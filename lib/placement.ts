export type Point = { x: number; y: number; visibility?: number };
export type Pin = Point & { width: number; angle: number };
export const fingers = ["Thumb", "Index", "Middle", "Ring", "Little"];
const fixed = [
  [0.69, 0.42, 30],
  [0.58, 0.29, 5],
  [0.49, 0.26, 0],
  [0.4, 0.29, -5],
  [0.3, 0.33, -10],
];
// Positions are fractions of the frame. Angles and spans use pixel distances.
export function placement(
  group: string,
  finger: number,
  ratio: number,
  points?: Point[],
): Pin[] {
  const pin = (x: number, y: number, width: number, angle = 0) => ({
    x,
    y,
    width,
    angle,
  });
  const ears = group === "Earrings",
    rings = group === "Rings",
    pendant = group === "Pendants";
  const span = (a: Point, b: Point) =>
    Math.hypot(a.x - b.x, (a.y - b.y) / ratio);
  const angle = (a: Point, b: Point) =>
    (Math.atan2((b.y - a.y) / ratio, b.x - a.x) * 180) / Math.PI;
  if (!points) {
    if (ears) return [pin(0.305, 0.374, 0.14), pin(0.693, 0.374, 0.14)];
    if (rings) {
      const [x, y, tilt] = fixed[finger];
      return [pin(x, y, 0.09, tilt)];
    }
    if (group === "Bracelets" || group === "Bangles")
      return [pin(0.47, 0.76, 0.335)];
    return [pin(0.5, pendant ? 0.65 : 0.607, pendant ? 0.245 : 0.396)];
  }
  if (ears) {
    const [l, r] = [points[234], points[454]].sort((a, b) => a.x - b.x);
    const w = span(l, r);
    return [l, r].map((pt, i) =>
      pin(
        pt.x + (i ? 1 : -1) * w * 0.055,
        pt.y + 0.195 * w * ratio,
        w * 0.4,
        angle(l, r) * 0.36,
      ),
    );
  }
  if (rings) {
    const i = [2, 5, 9, 13, 17][finger],
      a = points[i],
      b = points[i + 1];
    return [
      pin(
        a.x * 0.54 + b.x * 0.46,
        a.y * 0.54 + b.y * 0.46,
        span(points[5], points[17]) * (finger === 4 ? 0.29 : 0.35),
        angle(a, b) + 90,
      ),
    ];
  }
  if (group === "Bracelets" || group === "Bangles") {
    const a = points[0],
      b = points[9];
    return [
      pin(
        a.x + 0.13 * (a.x - b.x),
        a.y + 0.13 * (a.y - b.y),
        span(points[5], points[17]) * 1.14,
        angle(a, b) + 90,
      ),
    ];
  }
  const [l, r] = [points[11], points[12]].sort((a, b) => a.x - b.x);
  const w = span(l, r);
  return [
    pin(
      (l.x + r.x) / 2,
      (l.y + r.y) / 2 - (pendant ? 0.1 : 0.176) * w * ratio,
      w * (pendant ? 0.3 : 0.49),
      angle(l, r),
    ),
  ];
}
