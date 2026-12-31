import { useEffect, useRef, useState } from "react";
import { COMMUNITIES } from "../data/places.js";
import { createChitwanMap } from "../lib/chitwanMap.js";

const LAYERS = [
  ["forest", "Forest outside the parks", <i className="swatch forest" />],
  ["communities", "Towns and communities", "🏘️"],
  ["bote", "Bote communities", "🛶"],
  ["roads", "Highways", <i className="swatch road" />],
  ["limits", "40 km/h speed limit", <i className="swatch limit" />],
  ["elephants", "Elephants recorded, 2013–2016", "🐘"]
];
const ALL_ON = Object.fromEntries(LAYERS.map(([id]) => [id, true]));

export default function MapPage() {
  const element = useRef(null);
  const map = useRef(null);
  const [visible, setVisible] = useState(ALL_ON);

  useEffect(() => {
    map.current = createChitwanMap(element.current);
    return () => map.current.destroy();
  }, []);

  const toggle = (id, on) => {
    map.current.setVisible(id, on);
    setVisible((v) => ({ ...v, [id]: on }));
  };
  const open = ({ id, kind }) => {
    toggle(kind === "bote" ? "bote" : "communities", true);
    map.current.focus(id);
  };

  return (
    <div className="map-layout">
      <div id="map" ref={element} role="region" aria-label="Illustrated map of Chitwan National Park and nearby communities" />
      <aside>
        <h1>Map of Chitwan</h1>
        <ul className="legend">
          <li><span className="key"><i className="swatch park" /></span>National park</li>
          <li><span className="key"><i className="swatch land" /></span>Farmland and settlements</li>
          <li><span className="key"><i className="swatch river" /></span>Rivers</li>
          {LAYERS.map(([id, name, symbol]) => (
            <li key={id}>
              <label>
                <span className="key" aria-hidden="true">{symbol}</span>{name}
                <input type="checkbox" checked={visible[id]} onChange={(e) => toggle(id, e.target.checked)} />
              </label>
            </li>
          ))}
        </ul>
        <p className="small">🐘 under 45 incidents, 🐘🐘 45 to 99, 🐘🐘🐘 100 or more.</p>
        <h2>Communities</h2>
        {COMMUNITIES.map((c) => (
          <button key={c.id} className="area" onClick={() => open(c)}>
            <span aria-hidden="true">{c.kind === "bote" ? "🛶" : "🏘️"}</span> {c.name}
          </button>
        ))}
        <p className="small"><strong>To protect elephants from poaching, this map does not track them.</strong> The symbols show whole areas from a published study of past conflict, not where elephants are now. An area with no symbol is not necessarily safe.</p>
        <p className="small">Speed limits may be incomplete or out of date. Always follow roadside signs. Places are approximate.</p>
        <p className="small">Sources:{" "}
          <a href="https://nepjol.info/index.php/njz/article/download/30671/24513/90276">elephant conflict study</a>,{" "}
          <a href="https://english.onlinekhabar.com/wildlife-vehicle-collisions-in-nepal.html">Barandabhar speed limit</a>,{" "}
          <a href="https://globalvoices.org/2025/07/13/nepals-indigenous-bote-community-is-caught-between-conservation-and-survival/">Bote in Patihani</a>,{" "}
          <a href="https://mdpi.com/2071-1050/15/3/2834">Bote in Baghkhor</a>, OpenStreetMap.</p>
      </aside>
    </div>
  );
}
