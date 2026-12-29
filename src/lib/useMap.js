import { useEffect, useRef, useState } from "react";
import { createMap } from "./createMap.js";

// Returns a ref for the map's container, the map once ready, and any loading error.
export function useMap() {
  const element = useRef(null);
  const [map, setMap] = useState(null);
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

  return [element, map, error];
}
