import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { COMMUNITIES, ELEPHANT_AREAS, HIGHWAYS } from "../src/data/places.js";

const geo = JSON.parse(readFileSync(new URL("../src/data/geo.json", import.meta.url), "utf8"));

// Even-odd test over every ring, so holes count as outside.
const inside = ([y, x], rings) => rings.reduce((odd, ring) => {
  ring.forEach(([y1, x1], i) => {
    const [y2, x2] = ring[(i + 1) % ring.length];
    if (y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1) odd = !odd;
  });
  return odd;
}, false);

test("park covers its interior but not the communities", () => {
  assert.ok(inside([27.49, 84.53], geo.park));
  for (const place of COMMUNITIES) assert.ok(!inside(place.at, geo.park), place.name);
});

test("communities have unique ids", () => {
  assert.equal(new Set(COMMUNITIES.map((c) => c.id)).size, COMMUNITIES.length);
});

test("every highway has a line and a speed limit stretch", () => {
  for (const { id } of HIGHWAYS) {
    assert.ok(geo.highways[id].length, id);
    assert.ok(geo.limits40[id].length, id);
  }
});

test("elephant areas carry no dates and only rough positions", () => {
  for (const area of ELEPHANT_AREAS) {
    assert.deepEqual(Object.keys(area).sort(), ["at", "id", "incidents", "name"]);
    for (const n of area.at) assert.ok((String(n).split(".")[1] ?? "").length <= 3, area.name);
  }
});
