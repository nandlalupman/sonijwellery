export const tempo = {
  responsive: 0.16,
  hover: 0.28,
  layout: 0.42,
  drawer: 0.48,
  title: 0.78,
  photo: 1.15,
  cinema: 1.45,
};
export const ease = [0.22, 0.7, 0.18, 1] as const;
export const spring = {
  type: "spring",
  stiffness: 260,
  damping: 32,
  mass: 0.88,
} as const;
export const motionOK = "(prefers-reduced-motion: no-preference)";
export const largeMotion = motionOK + " and (min-width:901px)";
