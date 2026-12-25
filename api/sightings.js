import { getPool } from "../lib/db.js";
import { PERIODS, addDays, nepalToday, sampleRows, summarise } from "../lib/reports.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const days = Number(req.query.days ?? 30);
  if (!PERIODS.includes(days)) return res.status(400).json({ error: "days must be 7, 30 or 90" });

  const today = nepalToday();
  const pool = getPool();
  try {
    let rows;
    if (pool) {
      const result = await pool.query(
        `SELECT area_id AS area, to_char(seen_on, 'YYYY-MM-DD') AS date, group_type AS "group"
           FROM reports WHERE seen_on >= $1`,
        [addDays(today, -days)]
      );
      rows = result.rows;
    } else {
      rows = sampleRows(today);
    }
    res.setHeader("Cache-Control", "public, s-maxage=300");
    res.status(200).json({ sample: !pool, areas: summarise(rows, days, today) });
  } catch (error) {
    console.error(error);
    // Never fall back to sample data here: it could be mistaken for real reports.
    res.status(500).json({ error: "Reports are unavailable right now" });
  }
}
