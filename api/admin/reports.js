import { createHash, timingSafeEqual } from "node:crypto";
import { getPool } from "../../lib/db.js";
import { GROUPS, findArea, nepalToday } from "../../lib/reports.js";

const hash = (text) => createHash("sha256").update(text).digest();

export function parseReport(input, today) {
  const { date, lat, lng, group } = input ?? {};
  const validDate = typeof date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !Number.isNaN(Date.parse(date)) && new Date(date).toISOString().startsWith(date);
  if (!validDate || date > today) return { error: "date must be YYYY-MM-DD and not in the future" };
  if (typeof lat !== "number" || typeof lng !== "number") return { error: "lat and lng must be numbers" };
  if (!GROUPS.includes(group)) return { error: `group must be one of: ${GROUPS.join(", ")}` };
  const area = findArea(lat, lng);
  if (!area) return { error: "Location is outside every mapped area" };
  return { report: { area: area.id, date, lat, lng, group } };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const token = process.env.ADMIN_TOKEN;
  if (!token || !timingSafeEqual(hash(req.headers.authorization ?? ""), hash(`Bearer ${token}`))) {
    return res.status(401).json({ error: "Not authorised" });
  }
  const pool = getPool();
  if (!pool) return res.status(503).json({ error: "No database configured" });

  let input;
  try {
    input = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: "Body must be JSON" });
  }
  const { report, error } = parseReport(input, nepalToday());
  if (error) return res.status(400).json({ error });

  try {
    await pool.query(
      "INSERT INTO reports (area_id, seen_on, lat, lng, group_type) VALUES ($1, $2, $3, $4, $5)",
      [report.area, report.date, report.lat, report.lng, report.group]
    );
    res.status(201).json({ saved: { area: report.area, date: report.date, group: report.group } });
  } catch (dbError) {
    console.error(dbError);
    res.status(500).json({ error: "Could not save the report" });
  }
}
