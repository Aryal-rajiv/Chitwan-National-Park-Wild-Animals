import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { COMMUNITIES, ELEPHANT_AREAS, HIGHWAYS } from "../src/data/places.js";
import { circle, nest, smooth } from "../src/lib/shapes.js";

const geo = JSON.parse(readFileSync(new URL("../src/data/geo.json", import.meta.url), "utf8"));
const zones = JSON.parse(readFileSync(new URL("../src/data/zones.json", import.meta.url), "utf8"));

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

test("the blue zone surrounds the park without covering it", () => {
  const inBlue = (at) => zones.buffer.some((rings) => inside(at, rings));
  assert.ok(!inBlue([27.49, 84.53]));
  for (const id of ["sauraha", "madi", "kumroj"]) assert.ok(inBlue(COMMUNITIES.find((c) => c.id === id).at), id);
});

test("wetlands are closed shapes inside the map area", () => {
  assert.ok(zones.wetlands.length);
  for (const [ring] of zones.wetlands) {
    assert.deepEqual(ring[0], ring.at(-1));
    for (const [lat, lng] of ring) assert.ok(lat > 27.2 && lat < 27.9 && lng > 83.8 && lng < 85.1);
  }
});

test("smoothing adds points but keeps the ends", () => {
  const line = [[0, 0], [1, 0], [1, 1]];
  const result = smooth(line);
  assert.ok(result.length > line.length);
  assert.deepEqual([result[0], result.at(-1)], [line[0], line[2]]);
});

test("danger circles stay area-wide", () => {
  const [ring] = circle([27.5, 84.4], 2.2);
  for (const [lat, lng] of ring) {
    const km = Math.hypot((lat - 27.5) * 111.2, (lng - 84.4) * 111.2 * Math.cos((27.5 * Math.PI) / 180));
    assert.ok(Math.abs(km - 2.2) < 0.01);
  }
});

test("nest gives every outline its own holes", () => {
  const box = (a, b) => [[a, a], [a, b], [b, b], [b, a]];
  const [big, hole, island, apart] = [box(0, 10), box(2, 8), box(4, 6), box(20, 21)];
  assert.deepEqual(nest([hole, apart, big, island]), [[big, hole], [island], [apart]]);
});

test("nest keeps every forest ring", () => {
  for (const rings of geo.forest) assert.equal(nest(rings).flat().length, rings.length);
});
