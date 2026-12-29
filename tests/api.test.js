import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { parseReport } from "../api/admin/reports.js";
import { getPool } from "../lib/db.js";
import { sampleRows, summarise } from "../lib/reports.js";

const today = "2026-12-25";
const good = { date: "2026-12-20", lat: 27.462, lng: 84.335, group: "herd" };

test("assigns an exact position to a broad area", () => {
  assert.equal(parseReport(good, today).report.area, "madi");
});

test("rejects bad reports", () => {
  for (const change of [{ date: "2027-01-01" }, { date: "2026-02-31" }, { lat: "27.4" }, { group: "x" }, { lat: 28.5 }]) {
    assert.ok(parseReport({ ...good, ...change }, today).error, JSON.stringify(change));
  }
});

test("public summary hides recent reports and exact positions", () => {
  const rows = [
    { area: "madi", date: "2026-12-24", group: "herd", lat: 1 },
    { area: "madi", date: "2026-12-20", group: "herd", lat: 1 }
  ];
  const madi = summarise(rows, 7, today).find((a) => a.id === "madi");
  assert.equal(madi.count, 1);
  assert.deepEqual(madi.latest, { date: "2026-12-20", group: "herd" });
});

test("sample data has something to show", () => {
  assert.ok(summarise(sampleRows(today), 7, today).some((a) => a.count > 0));
});

test("schema and queries work in PostgreSQL", async () => {
  const db = new PGlite();
  await db.exec(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  // Point the app's pool at the in-process database.
  process.env.DATABASE_URL = "postgres://unused";
  process.env.ADMIN_TOKEN = "test-token";
  getPool().query = (sql, params) => db.query(sql, params);

  const call = async (path, req) => {
    const { default: handler } = await import(path);
    const res = { setHeader() {}, status(c) { this.code = c; return this; }, json(b) { this.body = b; } };
    await handler(req, res);
    return res;
  };
  const report = { ...good, date: new Date(Date.now() - 5 * 86400000).toISOString().slice(0, 10) };
  const post = (auth) => call("../api/admin/reports.js", { method: "POST", headers: { authorization: auth }, body: report });

  assert.equal((await post("Bearer wrong")).code, 401);
  assert.equal((await post("Bearer test-token")).code, 201);
  const res = await call("../api/sightings.js", { method: "GET", query: { days: "30" } });
  assert.equal(res.code, 200);
  assert.equal(res.body.sample, false);
  assert.equal(res.body.areas.find((a) => a.id === "madi").count, 1);

  const admin = (method, query = {}) =>
    call("../api/admin/reports.js", { method, query, headers: { authorization: "Bearer test-token" } });
  const { reports } = (await admin("GET")).body;
  assert.equal(reports.length, 1);
  assert.equal(reports[0].lat, undefined);
  assert.equal((await admin("DELETE", { id: "abc" })).code, 400);
  assert.equal((await admin("DELETE", { id: String(reports[0].id) })).code, 200);
  assert.equal((await admin("DELETE", { id: String(reports[0].id) })).code, 404);
});
