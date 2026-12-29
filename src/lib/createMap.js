import L from "leaflet";

const CENTER = [27.53, 84.33];
const KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;

// Text nodes only, so data can never run as HTML.
function popup(area) {
  const box = document.createElement("div");
  const lines = [
    area.name,
    `${area.count} elephant report(s) in this period`,
    area.latest && `Latest: ${area.latest.date} (${area.latest.group})`,
    `Other wildlife of concern: ${area.animals.join(", ")}`
  ];
  for (const line of lines.filter(Boolean)) {
    const row = document.createElement("div");
    row.textContent = line;
    box.append(row);
  }
  return box;
}

let googleLoading;
function loadGoogle() {
  googleLoading ??= new Promise((resolve, reject) => {
    window.onMapsReady = resolve;
    const script = document.createElement("script");
    script.src = "https://maps.googleapis.com/maps/api/js?loading=async&callback=onMapsReady&key=" + encodeURIComponent(KEY);
    script.onerror = () => { googleLoading = undefined; reject(new Error("Google Maps could not be loaded")); };
    document.head.appendChild(script);
  });
  return googleLoading;
}

async function googleMap(element) {
  await loadGoogle();
  const map = new google.maps.Map(element, {
    center: { lat: CENTER[0], lng: CENTER[1] }, zoom: 11, mapTypeId: "terrain"
  });
  const info = new google.maps.InfoWindow();
  let circles = {};
  const open = (area) => {
    info.setContent(popup(area));
    info.setPosition({ lat: area.lat, lng: area.lng });
    info.open(map);
  };
  let marker;
  return {
    // Calls back with (lat, lng) and marks the chosen spot.
    onPick(callback) {
      map.addListener("click", (e) => callback(e.latLng.lat(), e.latLng.lng()));
    },
    mark(point) {
      marker?.setMap(null);
      marker = point && new google.maps.Marker({ map, position: point });
    },
    show(areas, color, { clickable = true } = {}) {
      Object.values(circles).forEach((c) => c.setMap(null));
      info.close();
      circles = Object.fromEntries(areas.map((area) => {
        const circle = new google.maps.Circle({
          map, clickable, center: { lat: area.lat, lng: area.lng }, radius: area.radius_m,
          strokeColor: color(area), fillColor: color(area), strokeWeight: 2, fillOpacity: 0.35
        });
        circle.addListener("click", () => open(area));
        return [area.id, circle];
      }));
    },
    focus(area) { map.panTo({ lat: area.lat, lng: area.lng }); map.setZoom(12); open(area); },
    destroy() { element.replaceChildren(); }
  };
}

function openStreetMap(element) {
  const map = L.map(element).setView(CENTER, 11);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 17, attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);
  const layer = L.layerGroup().addTo(map);
  let circles = {};
  let marker;
  return {
    onPick(callback) {
      map.on("click", (e) => callback(e.latlng.lat, e.latlng.lng));
    },
    mark(point) {
      marker?.remove();
      marker = point && L.circleMarker([point.lat, point.lng], {
        radius: 9, color: "#fff", weight: 3, fillColor: "#111", fillOpacity: 1, interactive: false
      }).addTo(map);
    },
    show(areas, color, { clickable = true } = {}) {
      layer.clearLayers();
      circles = Object.fromEntries(areas.map((area) => {
        const circle = L.circle([area.lat, area.lng], {
          radius: area.radius_m, color: color(area), weight: 2, fillOpacity: 0.35, interactive: clickable
        }).addTo(layer);
        if (clickable) circle.bindPopup(popup(area));
        return [area.id, circle];
      }));
    },
    focus(area) { map.setView([area.lat, area.lng], 12); circles[area.id].openPopup(); },
    destroy() { map.remove(); }
  };
}

export async function createMap(element) {
  return KEY ? googleMap(element) : openStreetMap(element);
}
