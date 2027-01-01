import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import geo from "../data/geo.json";
import zones from "../data/zones.json";
import { COMMUNITIES, ELEPHANT_AREAS, HIGHWAYS, LANDMARKS, ZONES, elephantCount } from "../data/places.js";
import { circle, collection, lines, polygons } from "./shapes.js";

maplibregl.setWorkerUrl(workerUrl);

const BOUNDS = [[84.02, 27.38], [84.72, 27.72]];
const PHONE_BOUNDS = [[84.2, 27.4], [84.57, 27.7]]; // closer in, so labels do not overlap
const DANGER_KM = 2.2;

// Which drawn layers each switch in the map key controls. The first one of a zone takes clicks.
const GROUPS = {
  red: ["red-fill", "red-glow", "red-line"],
  blue: ["blue-fill", "blue-line"],
  wetlands: ["wetlands-fill", "wetlands-line"],
  danger: ["danger-fill", "danger-hatch", "danger-line"],
  forest: ["forest-fill"],
  roads: ["roads-case", "roads-line", "roads-name"],
  limits: ["limits-line"]
};

const byZoom = (...stops) => ["interpolate", ["exponential", 1.5], ["zoom"], ...stops];
const source = (data) => ({ type: "geojson", data, tolerance: 0.2 });
const round = { "line-join": "round", "line-cap": "round" };
const fill = (id, from, paint) => ({ id, type: "fill", source: from, paint });
const stroke = (id, from, paint) => ({ id, type: "line", source: from, layout: round, paint });
const names = (id, filter, layout, paint) => ({
  id, type: "symbol", source: "names", filter: ["in", ["get", "kind"], ["literal", filter]],
  layout: { "text-field": ["get", "name"], "text-font": ["Open Sans Bold"], "text-padding": 6, ...layout },
  paint: { "text-halo-width": 1.6, ...paint }
});

function buildStyle() {
  const landmarks = LANDMARKS.map(({ name, at: [lat, lng], className }) => ({
    type: "Feature", properties: { name, kind: className }, geometry: { type: "Point", coordinates: [lng, lat] }
  }));
  return {
    version: 8,
    sources: {
      hills: {
        type: "raster-dem", encoding: "terrarium", tileSize: 256, maxzoom: 12,
        tiles: ["https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png"],
        attribution: '<a href="https://registry.opendata.aws/terrain-tiles/">Terrain Tiles</a>'
      },
      forest: source(polygons(geo.forest)),
      parsa: source(polygons([geo.parsa])),
      red: { ...source(polygons([geo.park])),
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>' },
      blue: source(polygons(zones.buffer)),
      wetlands: source(polygons(zones.wetlands)),
      danger: source(collection(ELEPHANT_AREAS.map(({ at }) => polygons([circle(at, DANGER_KM)])))),
      rivers: source(collection(Object.entries(geo.rivers).map(([id, list]) => lines(list, { id })))),
      roads: source(collection(HIGHWAYS.map(({ id, name }) => lines(geo.highways[id], { id, name })))),
      limits: source(collection(HIGHWAYS.map(({ id }) => lines(geo.limits40[id])))),
      names: source(collection(landmarks))
    },
    layers: [
      { id: "land", type: "background", paint: { "background-color": "#f3ead0" } },
      fill("forest-fill", "forest", { "fill-color": "#a9cf94" }),
      fill("parsa-fill", "parsa", { "fill-color": "#8fbf82" }),
      fill("park-base", "red", { "fill-color": "#7fb877" }),
      // Zone colours go under the hill shading, so they stay clear and the hills still show.
      fill("blue-fill", "blue", { "fill-color": "#9cc3f5", "fill-opacity": 0.72 }),
      fill("red-fill", "red", { "fill-color": "#ee8b80", "fill-opacity": 0.88 }),
      { id: "hills", type: "hillshade", source: "hills",
        paint: { "hillshade-exaggeration": 0.45, "hillshade-shadow-color": "#2f4a35", "hillshade-highlight-color": "#fffdf0" } },
      stroke("blue-line", "blue", { "line-color": "#1d5fb8", "line-width": 1.5, "line-dasharray": [2, 2.5] }),
      stroke("red-glow", "red", { "line-color": "#e0282e", "line-width": byZoom(9, 8, 14, 26), "line-blur": byZoom(9, 8, 14, 24), "line-opacity": 0.55 }),
      stroke("red-line", "red", { "line-color": "#b3141b", "line-width": byZoom(9, 1.6, 14, 4) }),
      stroke("rivers-case", "rivers", { "line-color": "#eaf6ff", "line-width": byZoom(9, 4, 14, 20), "line-opacity": 0.8 }),
      stroke("rivers-line", "rivers", { "line-color": "#3f9bdc",
        "line-width": byZoom(9, ["match", ["get", "id"], "narayani", 3.5, 2], 14, ["match", ["get", "id"], "narayani", 18, 10]) }),
      fill("wetlands-fill", "wetlands", { "fill-color": "#12b5b0" }),
      stroke("wetlands-line", "wetlands", { "line-color": "#067a7b", "line-width": byZoom(9, 1.6, 14, 2.5) }),
      fill("danger-fill", "danger", { "fill-color": "#ff8a00", "fill-opacity": 0.22 }),
      fill("danger-hatch", "danger", { "fill-pattern": "hatch", "fill-opacity": 0.55 }),
      stroke("danger-line", "danger", { "line-color": "#c65a00", "line-width": 2 }),
      stroke("roads-case", "roads", { "line-color": "#4a3420", "line-width": byZoom(9, 3.5, 14, 13) }),
      stroke("roads-line", "roads", { "line-color": "#ffcf5c", "line-width": byZoom(9, 2, 14, 9) }),
      stroke("limits-line", "limits", { "line-color": "#6a1b9a", "line-width": byZoom(9, 2, 14, 9) }),
      { id: "roads-name", type: "symbol", source: "roads", minzoom: 9.5,
        layout: { "symbol-placement": "line", "text-field": ["get", "name"], "text-font": ["Open Sans Bold"], "text-size": 12, "symbol-spacing": 420 },
        paint: { "text-color": "#3a2915", "text-halo-color": "#fff3cf", "text-halo-width": 2 } },
      names("river-names", ["river-name"], { "text-size": 13 }, { "text-color": "#0f5687", "text-halo-color": "#fff" }),
      names("forest-names", ["forest-name"], { "text-size": 12 }, { "text-color": "#14502b", "text-halo-color": "#fff" }),
      names("park-names", ["park-name", "park-name minor"],
        { "text-size": byZoom(9, 13, 13, 26), "text-letter-spacing": 0.14, "text-max-width": 9 },
        { "text-color": "#7d0f14", "text-halo-color": "#fff" })
    ]
  };
}

function hatchImage(size = 16) {
  const canvas = Object.assign(document.createElement("canvas"), { width: size, height: size });
  const pen = canvas.getContext("2d");
  pen.strokeStyle = "#c65a00";
  pen.lineWidth = 2.5;
  for (const shift of [-size, 0, size]) {
    pen.beginPath();
    pen.moveTo(shift - 2, size + 2);
    pen.lineTo(shift + size + 2, -2);
    pen.stroke();
  }
  return pen.getImageData(0, 0, size, size);
}

// Text nodes only, so data can never run as HTML.
function popupContent(title, text) {
  const box = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = title;
  box.append(heading, document.createElement("br"), text);
  return box;
}

// Draws the whole map from our own data. Only the hill shading is downloaded, and the map works without it.
export function createChitwanMap(element) {
  const phone = element.clientWidth < 760;
  const map = new maplibregl.Map({
    container: element,
    style: buildStyle(),
    bounds: phone ? PHONE_BOUNDS : BOUNDS,
    fitBoundsOptions: { padding: phone ? 10 : { left: 350, top: 20, right: 20, bottom: 20 } },
    maxBounds: [[83.3, 26.95], [85.3, 28.1]],
    minZoom: 8.5, maxZoom: 15, maxPitch: 60,
    attributionControl: { compact: phone }
  });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), "top-right");
  map.addControl(new maplibregl.FullscreenControl(), "top-right");
  if (!phone) map.addControl(new maplibregl.ScaleControl(), "bottom-right");

  const popup = new maplibregl.Popup({ maxWidth: "260px", offset: 14 });
  const openPopup = (lngLat, title, text) => popup.setLngLat(lngLat).setDOMContent(popupContent(title, text)).addTo(map);

  const markers = { communities: [], bote: [], danger: [], limits: [] };
  const pin = (group, [lat, lng], className, text, title, details) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `pin ${className}`;
    button.textContent = text;
    button.title = title;
    button.setAttribute("aria-label", title);
    const open = () => openPopup([lng, lat], title, details);
    button.addEventListener("click", (event) => { event.stopPropagation(); open(); });
    markers[group].push(new maplibregl.Marker({ element: button }).setLngLat([lng, lat]).addTo(map));
    return open;
  };

  ELEPHANT_AREAS.forEach(({ name, at, incidents }) =>
    pin("danger", at, "elephant", "🐘".repeat(elephantCount(incidents)), `Danger area: ${name}`,
      `${incidents} elephant conflict incidents reported in this area, 2013–2016. This is not a current location.`));
  HIGHWAYS.forEach(({ name, limitAt, limitText }) => pin("limits", limitAt, "speed", "40", `${name}: 40 km/h`, limitText));
  const places = Object.fromEntries(COMMUNITIES.map(({ id, name, kind, at, text }) => {
    const bote = kind === "bote";
    return [id, { at, open: pin(bote ? "bote" : "communities", at, `place ${kind}`, `${bote ? "🛶" : "🏘️"} ${name}`, name, text) }];
  }));

  const hidden = new Set();
  let ready = false;
  const apply = (id) => (GROUPS[id] ?? []).forEach((layer) =>
    map.setLayoutProperty(layer, "visibility", hidden.has(id) ? "none" : "visible"));
  map.on("style.load", () => {
    map.addImage("hatch", hatchImage(), { pixelRatio: 2 });
    ready = true;
    hidden.forEach(apply);
  });

  const zoneAt = (point) => {
    if (!ready) return undefined;
    const hits = map.queryRenderedFeatures(point, { layers: ZONES.map(({ id }) => GROUPS[id][0]) }).map((f) => f.layer.id);
    return ZONES.find(({ id }) => hits.includes(GROUPS[id][0]));
  };
  map.on("click", (event) => {
    const zone = zoneAt(event.point);
    if (zone) openPopup(event.lngLat, zone.name, zone.text);
  });
  map.on("mousemove", (event) => { map.getCanvas().style.cursor = zoneAt(event.point) ? "pointer" : ""; });

  return {
    setVisible(id, visible) {
      visible ? hidden.delete(id) : hidden.add(id);
      if (ready) apply(id);
      markers[id]?.forEach((marker) => { marker.getElement().hidden = !visible; });
    },
    focus(id) {
      const { at: [lat, lng], open } = places[id];
      map.flyTo({ center: [lng, lat], zoom: 12.5, duration: 1800 });
      open();
    },
    destroy() { map.remove(); }
  };
}
