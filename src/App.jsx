import { useEffect, useRef, useState } from "react";
import { COMMUNITIES, ZONES } from "./data/places.js";
import { createChitwanMap } from "./lib/chitwanMap.js";

const LAYERS = [
  ["forest", "Forest outside the parks", <i className="swatch forest" />],
  ["communities", "Towns and communities", "🏘️"],
  ["bote", "Bote communities", "🛶"],
  ["roads", "Highways", <i className="swatch road" />],
  ["limits", "40 km/h speed limit", <i className="swatch limit" />]
];
const ALL_ON = Object.fromEntries([...ZONES, ...LAYERS.map(([id]) => ({ id }))].map(({ id }) => [id, true]));
const isPhone = () => window.matchMedia("(max-width: 760px)").matches;

export default function App() {
  const element = useRef(null);
  const map = useRef(null);
  const [visible, setVisible] = useState(ALL_ON);
  const [open, setOpen] = useState(() => !isPhone());
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    try {
      map.current = createChitwanMap(element.current);
    } catch (error) {
      console.error(error);
      setFailed(true); // usually a browser without WebGL
    }
    return () => { map.current?.destroy(); map.current = null; };
  }, []);

  const toggle = (id, on) => {
    map.current?.setVisible(id, on);
    setVisible((v) => ({ ...v, [id]: on }));
  };
  const show = ({ id, kind }) => {
    toggle(kind === "bote" ? "bote" : "communities", true);
    if (isPhone()) setOpen(false);
    map.current?.focus(id);
  };
  const checkbox = (id) => (
    <input type="checkbox" checked={visible[id]} onChange={(e) => toggle(id, e.target.checked)} />
  );

  return (
    <main>
      <div id="map" ref={element} role="region" aria-label="Map of Chitwan National Park, its zones and nearby communities" />
      {failed && <p className="map-error" role="alert">The map could not start. It needs a browser with WebGL turned on.</p>}
      <section className={`panel ${open ? "open" : ""}`} aria-label="Map key">
        <header>
          <div>
            <h1>Chitwan National Park</h1>
            <p>Unofficial map, not a government website</p>
          </div>
          <button className="fold" aria-expanded={open} aria-controls="panel-body" onClick={() => setOpen(!open)}>
            {open ? "Hide" : "Map key"}
          </button>
        </header>
        <div id="panel-body" hidden={!open}>
          <ul className="zones">
            {ZONES.map(({ id, name, short }) => (
              <li key={id}>
                <label>
                  <i className={`swatch ${id}`} />
                  <span><strong>{name}</strong>{short}</span>
                  {checkbox(id)}
                </label>
              </li>
            ))}
          </ul>
          <ul className="layers">
            {LAYERS.map(([id, name, symbol]) => (
              <li key={id}>
                <label><span className="key" aria-hidden="true">{symbol}</span><span>{name}</span>{checkbox(id)}</label>
              </li>
            ))}
          </ul>
          <h2>Go to</h2>
          <div className="chips">
            {COMMUNITIES.map((c) => <button key={c.id} onClick={() => show(c)}>{c.name}</button>)}
          </div>
          <details>
            <summary>If you meet a wild elephant</summary>
            <ul>
              <li>Keep well away and move to a safe building or vehicle. Do not approach.</li>
              <li>Do not throw things, use fire crackers at close range, or surround the animal.</li>
              <li>Do not use flash or gather to take photos.</li>
              <li>Warn your neighbours and tell the park office, buffer zone committee or police (dial 100 in Nepal).</li>
            </ul>
          </details>
          <details>
            <summary>About this map</summary>
            <p><strong>To protect elephants from poaching, this map does not track them.</strong> Danger areas come from a published study of conflict in 2013–2016. 🐘 is under 45 incidents, 🐘🐘 45 to 99, 🐘🐘🐘 100 or more. The circles are approximate, and an area without one is not necessarily safe.</p>
            <p>The blue zone is an estimate, not the legal boundary. Places are approximate. Speed limits may be out of date: always follow roadside signs.</p>
            <p>Sources:{" "}
              <a href="https://dnpwc.gov.np/media/publication/Chitwan_brochure_2019.pdf">park brochure</a>,{" "}
              <a href="https://nepjol.info/index.php/njz/article/download/30671/24513/90276">elephant conflict study</a>,{" "}
              <a href="https://english.onlinekhabar.com/wildlife-vehicle-collisions-in-nepal.html">Barandabhar speed limit</a>,{" "}
              <a href="https://globalvoices.org/2025/07/13/nepals-indigenous-bote-community-is-caught-between-conservation-and-survival/">Bote in Patihani</a>,{" "}
              <a href="https://mdpi.com/2071-1050/15/3/2834">Bote in Baghkhor</a>, OpenStreetMap.</p>
          </details>
        </div>
      </section>
    </main>
  );
}
