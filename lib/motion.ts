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
export const desktop =
  "(min-width:1024px) and (hover:hover) and (pointer:fine)";
export const largeMotion = motionOK + " and " + desktop;
export const choreography = {
  railRatio: 0.74,
  scrub: 0.76,
  edgeHold: 0.12,
  wheelMultiplier: 0.78,
  lerp: 0.115,
  stagger: 0.085,
  parallax: 12,
  orbitRate: 0.095,
  wheelPeriod: 40,
  heroPeriod: 6,
  inertia: 0.13,
  dpr: { touch: 1, desktop: 1.5 },
} as const;
export function restoreKey(section: string) {
  return location.pathname + "#" + section;
}
// Keep server-rendered content visible while below-the-fold timelines are idle.
export function onApproach(
  element: Element,
  mount: () => () => void,
  margin = 460,
) {
  let release: (() => void) | undefined;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      release = mount();
    },
    { rootMargin: margin + "px 0px" },
  );
  observer.observe(element);
  return () => {
    observer.disconnect();
    release?.();
  };
}

export const stageMotion = largeMotion + " and (min-height:650px)";
