import { useEffect, useRef, useState } from "react";
import { createMap } from "../lib/createMap.js";

const COLORS = { high: "#c0392b", some: "#e08e0b", none: "#6b7a70" };
const level = (area) => (area.count >= 3 ? "high" : area.count ? "some" : "none");

export default function MapPage() {
  const element = useRef(null);
  const [map, setMap] = useState(null);
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    let created;
    // A fresh child per mount keeps React's double-run in development from reusing a map.
    const holder = document.createElement("div");
    holder.className = "map-holder";
    element.current.append(holder);
    createMap(holder).then((m) => {
      if (cancelled) return m.destroy();
      created = m;
      setMap(m);
    }).catch((e) => setError(e.message));
    return () => { cancelled = true; created?.destroy(); holder.remove(); };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setData(null);
    setError("");
    fetch(`/api/sightings?days=${days}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Reports are unavailable right now. This does not mean areas are safe.");
        return res.json();
      })
      .then(setData)
      .catch((e) => e.name !== "AbortError" && setError(e.message));
    return () => controller.abort();
  }, [days]);

  useEffect(() => {
    if (map) map.show(data?.areas ?? [], (area) => COLORS[level(area)]);
  }, [map, data]);

  const areas = [...(data?.areas ?? [])].sort((a, b) => b.count - a.count);

  return (
    <>
      {data?.sample && <p className="banner">Demonstration only: these elephant reports are made up and are not real sightings.</p>}
      {error && <p className="banner" role="alert">{error}</p>}
      <div className="map-layout">
        <div id="map" ref={element} role="region" aria-label="Map of areas around Chitwan National Park" />
        <aside>
          <h1>Elephant reports by area</h1>
          <label>Period{" "}
            <select value={days} onChange={(e) => setDays(Number(e.target.value))}>
              <option value={7}>Last 7 days</option>
              <option value={30}>Last 30 days</option>
              <option value={90}>Last 90 days</option>
            </select>
          </label>
          <ul className="legend">
            <li><span className="dot high" />3 or more reports</li>
            <li><span className="dot some" />1–2 reports</li>
            <li><span className="dot none" />No reports (this does not mean safe)</li>
          </ul>
          <div aria-live="polite">
            {!data && !error && <p>Loading…</p>}
            {areas.map((area) => (
              <button key={area.id} className="area" onClick={() => map?.focus(area)}>
                <span className={`dot ${level(area)}`} /><strong>{area.name}</strong>
                <small>{area.count} report(s)</small>
              </button>
            ))}
          </div>
          <p className="small">Do not rely on this map for your safety. Reports are delayed by at least 2 days, and areas are approximate circles, not official boundaries. Exact and live animal positions are deliberately not shown.</p>
        </aside>
      </div>
    </>
  );
}
