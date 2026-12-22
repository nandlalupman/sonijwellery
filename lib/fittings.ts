// Only front-facing pieces with transparent artwork can be fitted.
export const fittings: Record<string, number[]> = {
  Earrings: [1, 9, 14, 5, 11],
  Rings: [3, 7],
  Necklaces: [18, 19],
  Pendants: [8, 4],
  Bracelets: [2, 12],
  Bangles: [6, 20],
};
export function fittingFor(id: number) {
  return Object.keys(fittings).find((name) => fittings[name].includes(id));
}
export type Model = "face" | "hand" | "pose";
export function trackerFor(group: string): Model {
  return group === "Earrings"
    ? "face"
    : group === "Necklaces" || group === "Pendants"
      ? "pose"
      : "hand";
}
