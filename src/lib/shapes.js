// Our data files store [lat, lng]; GeoJSON wants [lng, lat].
const flip = ([lat, lng]) => [lng, lat];
const closed = (ring) => (ring[0].join() === ring.at(-1).join() ? ring : [...ring, ring[0]]);

// Chaikin corner cutting: rounds off bends and keeps both end points.
export function smooth(line, passes = 2) {
  for (let pass = 0; pass < passes && line.length > 2; pass++) {
    const next = [line[0]];
    for (let i = 0; i < line.length - 1; i++) {
      const [ax, ay] = line[i], [bx, by] = line[i + 1];
      next.push([ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25], [ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75]);
    }
    next.push(line.at(-1));
    line = next;
  }
  return line;
}

const ringArea = (ring) => Math.abs(ring.reduce((sum, [y1, x1], i) => {
  const [y2, x2] = ring[(i + 1) % ring.length];
  return sum + x1 * y2 - x2 * y1;
}, 0));

const contains = (ring, [y, x]) => ring.reduce((odd, [y1, x1], i) => {
  const [y2, x2] = ring[(i + 1) % ring.length];
  return y1 > y !== y2 > y && x < ((x2 - x1) * (y - y1)) / (y2 - y1) + x1 ? !odd : odd;
}, false);

// Rings can touch, so go by where most of the inner ring's points are.
const surrounds = (outer, inner) => inner.filter((point) => contains(outer, point)).length > inner.length / 2;

// Our shapes are plain lists of rings (even-odd: a ring inside a ring is a hole).
// GeoJSON needs each outline followed by its own holes.
export function nest(rings) {
  const placed = [];
  for (const ring of [...rings].sort((a, b) => ringArea(b) - ringArea(a))) {
    const around = placed.filter((other) => surrounds(other.ring, ring));
    const parent = around.at(-1); // smallest one, because of the sort
    if (around.length % 2) {
      placed.push({ ring });
      parent.holes.push(ring);
    } else placed.push({ ring, holes: [] });
  }
  return placed.filter(({ holes }) => holes).map(({ ring, holes }) => [ring, ...holes]);
}

export const polygons = (list) => ({
  type: "Feature", properties: {},
  geometry: { type: "MultiPolygon", coordinates: list.flatMap(nest).map((rings) => rings.map((ring) => closed(ring).map(flip))) }
});

export const lines = (list, properties = {}) => ({
  type: "Feature", properties,
  geometry: { type: "MultiLineString", coordinates: list.map((line) => smooth(line).map(flip)) }
});

export const collection = (features) => ({ type: "FeatureCollection", features });

export function circle([lat, lng], km, steps = 64) {
  const ring = Array.from({ length: steps }, (_, i) => {
    const turn = (i / steps) * 2 * Math.PI;
    return [lat + (km / 111.2) * Math.sin(turn), lng + (km / (111.2 * Math.cos((lat * Math.PI) / 180))) * Math.cos(turn)];
  });
  return [ring];
}
