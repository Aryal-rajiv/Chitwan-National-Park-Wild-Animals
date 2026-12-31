import L from "leaflet";
import geo from "../data/geo.json";
import { COMMUNITIES, ELEPHANT_AREAS, HIGHWAYS, LANDMARKS, elephantCount } from "../data/places.js";

const BOUNDS = [[27.38, 84.02], [27.72, 84.68]];
const PHONE_BOUNDS = [[27.4, 84.2], [27.7, 84.57]]; // closer in, so labels do not overlap

// Text nodes only, so data can never run as HTML.
function popup(title, text) {
  const box = document.createElement("div");
  const heading = document.createElement("strong");
  heading.textContent = title;
  box.append(heading, document.createElement("br"), text);
  return box;
}

function badge(className, text) {
  const element = document.createElement("span");
  element.className = className;
  element.textContent = text;
  return L.divIcon({ className: "pin", html: element, iconSize: [0, 0] });
}

const label = (at, className, text) =>
  L.marker(at, { icon: badge(className, text), interactive: false, keyboard: false });

const pin = (at, className, text, title, details) =>
  L.marker(at, { icon: badge(className, text), title, alt: title }).bindPopup(popup(title, details));

// Draws the whole map from our own data (no background tiles).
export function createChitwanMap(element) {
  const map = L.map(element, { minZoom: 9, maxZoom: 14, zoomSnap: 0.25, maxBounds: [[27.1, 83.6], [27.95, 85.1]] });
  map.fitBounds(element.clientWidth < 600 ? PHONE_BOUNDS : BOUNDS);
  map.attributionControl.addAttribution('Map data &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>');

  // Panes fix the drawing order, so switching a layer off and on keeps it in place.
  ["forest", "parks", "rivers", "roads", "limits"].forEach((name, i) => {
    map.createPane(name).style.zIndex = 410 + i;
  });
  const layers = Object.fromEntries(
    ["forest", "communities", "bote", "roads", "limits", "elephants"].map((id) => [id, L.layerGroup().addTo(map)])
  );
  const area = (rings, pane, style) => L.polygon(rings, { pane, interactive: false, fillOpacity: 1, ...style });
  const line = (lines, pane, color, weight) => L.polyline(lines, { pane, interactive: false, color, weight });

  geo.forest.forEach((rings) => area(rings, "forest", { stroke: false, fillColor: "#8fc27a" }).addTo(layers.forest));
  area(geo.parsa, "parks", { color: "#1f6b3a", weight: 1.5, dashArray: "5 5", fillColor: "#5fa65c" }).addTo(map);
  area(geo.park, "parks", { color: "#14502b", weight: 3, fillColor: "#3f8f4c" }).addTo(map);
  Object.entries(geo.rivers).forEach(([id, lines]) =>
    line(lines, "rivers", "#4aa3d8", id === "narayani" ? 7 : 4).addTo(map));

  HIGHWAYS.forEach(({ id, name, at, limitAt, limitText }) => {
    const weight = id === "east-west" ? 6 : 4;
    line(geo.highways[id], "roads", "#4a3420", weight + 3).addTo(layers.roads);
    line(geo.highways[id], "roads", "#ffc53d", weight).addTo(layers.roads);
    if (at) label(at, "road-name", name).addTo(layers.roads);
    line(geo.limits40[id], "limits", "#d62828", weight).addTo(layers.limits);
    pin(limitAt, "speed", "40", `${name}: 40 km/h`, limitText).addTo(layers.limits);
  });

  LANDMARKS.forEach(({ at, className, name }) => label(at, className, name).addTo(map));

  const markers = {};
  COMMUNITIES.forEach(({ id, name, kind, at, text }) => {
    const bote = kind === "bote";
    markers[id] = pin(at, `place ${kind}`, `${bote ? "🛶" : "🏘️"} ${name}`, name, text)
      .addTo(bote ? layers.bote : layers.communities);
  });
  ELEPHANT_AREAS.forEach(({ name, at, incidents }) =>
    pin(at, "elephant", "🐘".repeat(elephantCount(incidents)), `Elephants: ${name}`,
      `${incidents} conflict incidents reported in this area, 2013–2016. This is not a current location.`).addTo(layers.elephants));

  return {
    setVisible(id, visible) { visible ? layers[id].addTo(map) : layers[id].remove(); },
    focus(id) {
      map.setView(markers[id].getLatLng(), 12);
      markers[id].openPopup();
    },
    destroy() { map.remove(); }
  };
}
