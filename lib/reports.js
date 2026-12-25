import { AREAS } from "./areas.js";

export const DELAY_DAYS = 2; // newer reports are not made public
export const PERIODS = [7, 30, 90];
export const GROUPS = ["herd", "lone elephant"];
const DAY = 86400000;

// Today's date in Nepal as YYYY-MM-DD.
export const nepalToday = (now = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(now);

export const addDays = (date, days) =>
  new Date(Date.parse(date) + days * DAY).toISOString().slice(0, 10);

function distanceM(lat1, lng1, lat2, lng2) {
  const rad = Math.PI / 180;
  const a = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lng2 - lng1) * rad) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(a));
}

export function findArea(lat, lng) {
  const [nearest] = AREAS
    .map((area) => ({ area, distance: distanceM(lat, lng, area.lat, area.lng) }))
    .sort((a, b) => a.distance - b.distance);
  return nearest.distance <= nearest.area.radius_m ? nearest.area : null;
}

// rows: [{ area, date, group }]. Only these three fields ever reach the public.
export function summarise(rows, days, today) {
  const newest = addDays(today, -DELAY_DAYS);
  const oldest = addDays(today, -days);
  const visible = rows.filter((r) => r.date >= oldest && r.date <= newest);
  return AREAS.map((area) => {
    const found = visible
      .filter((r) => r.area === area.id)
      .sort((a, b) => b.date.localeCompare(a.date));
    return {
      ...area,
      count: found.length,
      latest: found[0] ? { date: found[0].date, group: found[0].group } : null
    };
  });
}

// Made-up reports, dated relative to today so the demo never goes empty.
export function sampleRows(today) {
  return [
    ["madi", 3, "herd"], ["madi", 5, "herd"], ["madi", 9, "lone elephant"],
    ["sauraha", 4, "lone elephant"], ["sauraha", 24, "lone elephant"],
    ["kumroj", 21, "herd"], ["meghauli", 70, "lone elephant"]
  ].map(([area, ago, group]) => ({ area, date: addDays(today, -ago), group }));
}
