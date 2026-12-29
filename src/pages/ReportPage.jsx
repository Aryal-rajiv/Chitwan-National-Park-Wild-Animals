import { useCallback, useEffect, useState } from "react";
import { AREAS } from "../../lib/areas.js";
import { GROUPS, findArea, nepalToday } from "../../lib/reports.js";
import { useMap } from "../lib/useMap.js";

const KEY = "report-password";
const areaName = (id) => AREAS.find((a) => a.id === id)?.name ?? id;

async function api(password, { method = "GET", id, body } = {}) {
  const res = await fetch("/api/admin/reports" + (id ? `?id=${id}` : ""), {
    method,
    headers: { Authorization: `Bearer ${password}`, "Content-Type": "application/json" },
    body: body && JSON.stringify(body)
  }).catch(() => { throw new Error("No connection. Nothing was changed."); });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error ?? "Something went wrong");
    error.status = res.status;
    throw error;
  }
  return data;
}

function Login({ onLogin }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { reports } = await api(password);
      onLogin(password, reports);
    } catch (e) {
      setError(e.status === 401 ? "Wrong password" : e.message);
      setBusy(false);
    }
  }

  return (
    <main className="login">
      <h1>Add an elephant report</h1>
      <p>For trusted reporters only.</p>
      <form onSubmit={submit}>
        <label>Password
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
        </label>
        <button className="button" disabled={busy}>{busy ? "Checking…" : "Log in"}</button>
      </form>
      {error && <p className="error" role="alert">{error}</p>}
    </main>
  );
}

function ReportForm({ password, initialReports, onLogout }) {
  const [element, map, mapError] = useMap();
  const [point, setPoint] = useState(null);
  const [date, setDate] = useState(nepalToday);
  const [group, setGroup] = useState(GROUPS[0]);
  const [reports, setReports] = useState(initialReports);
  const [message, setMessage] = useState({ text: "", ok: true });
  const [busy, setBusy] = useState(false);
  const area = point && findArea(point.lat, point.lng);

  useEffect(() => {
    if (!map) return;
    map.show(AREAS, () => "#1f4d33", { clickable: false });
    map.onPick((lat, lng) => { setPoint({ lat, lng }); setMessage({ text: "", ok: true }); });
  }, [map]);

  useEffect(() => map?.mark(point), [map, point]);

  // Without a list to start from (after a page reload), fetch it.
  const refresh = useCallback(async () => {
    try {
      setReports((await api(password)).reports);
    } catch (e) {
      if (e.status === 401) return onLogout();
      setMessage({ text: e.message, ok: false });
    }
  }, [password, onLogout]);

  useEffect(() => { if (!initialReports) refresh(); }, [initialReports, refresh]);

  async function run(action, done) {
    setBusy(true);
    try {
      await action();
      setMessage({ text: done, ok: true });
      await refresh();
    } catch (e) {
      if (e.status === 401) return onLogout();
      setMessage({ text: e.message, ok: false });
    } finally {
      setBusy(false);
    }
  }

  const save = (event) => {
    event.preventDefault();
    run(async () => {
      await api(password, { method: "POST", body: { date, group, ...point } });
      setPoint(null);
    }, `Saved. It appears on the public map at least 2 days after the date seen.`);
  };

  const remove = (report) => {
    if (!window.confirm(`Delete the ${areaName(report.area)} report of ${report.date}?`)) return;
    run(() => api(password, { method: "DELETE", id: report.id }), "Report deleted.");
  };

  return (
    <div className="map-layout">
      <div id="map" ref={element} role="region" aria-label="Tap the map where the elephant was seen" />
      <aside>
        <h1>Add an elephant report</h1>
        <p>Tap the map where the elephant was seen.</p>
        {mapError && <p className="error" role="alert">{mapError}</p>}
        <form onSubmit={save}>
          <p className={point && !area ? "error" : ""}>
            {!point ? "No spot chosen yet." : area ? `Spot chosen in ${area.name}.` : "That spot is outside the mapped areas (green circles)."}
          </p>
          <label>Date seen
            <input type="date" value={date} max={nepalToday()} onChange={(e) => setDate(e.target.value)} required />
          </label>
          <label>What was seen
            <select value={group} onChange={(e) => setGroup(e.target.value)}>
              {GROUPS.map((g) => <option key={g}>{g}</option>)}
            </select>
          </label>
          <button className="button" disabled={!area || busy}>{busy ? "Working…" : "Save report"}</button>
        </form>
        {message.text && <p className={message.ok ? "success" : "error"} role="status">{message.text}</p>}
        <h2>Recent reports</h2>
        {reports?.length === 0 && <p>None yet.</p>}
        <ul className="recent">
          {reports?.map((r) => (
            <li key={r.id}>
              <span>{areaName(r.area)}, {r.date} ({r.group})</span>
              <button onClick={() => remove(r)} disabled={busy}>Delete</button>
            </li>
          ))}
        </ul>
        <button onClick={onLogout}>Log out</button>
      </aside>
    </div>
  );
}

export default function ReportPage() {
  // Kept only until the browser tab is closed.
  const [password, setPassword] = useState(() => sessionStorage.getItem(KEY));
  const [reports, setReports] = useState(null);

  const login = (value, list) => {
    sessionStorage.setItem(KEY, value);
    setReports(list);
    setPassword(value);
  };
  const logout = useCallback(() => {
    sessionStorage.removeItem(KEY);
    setPassword(null);
  }, []);

  return password
    ? <ReportForm password={password} initialReports={reports} onLogout={logout} />
    : <Login onLogin={login} />;
}
