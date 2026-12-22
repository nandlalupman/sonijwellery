"use client";
import { useLayoutEffect } from "react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { motionOK, tempo, choreography } from "@/lib/motion";
gsap.registerPlugin(Flip);
let source:
  | { path: string; time: number; state: ReturnType<typeof Flip.getState> }
  | undefined;
let back = false;
const positions = new Map<string, { top: number; rail: number }>();
// Snapshot geometry before Next changes the route. No navigation waits on a tween.
function capture(e: MouseEvent) {
  if (
    !(e.target instanceof Element) ||
    e.button ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey
  )
    return;
  const link = e.target.closest("a"),
    quick = e.target.closest<HTMLElement>(
      ".quick,.ocPoint,.ocItems button,.ocStrip button",
    );
  if (link?.origin === location.origin && link.pathname !== location.pathname) {
    positions.set(location.pathname, {
      top: scrollY,
      rail: document.querySelector(".railClip")?.scrollLeft || 0,
    });
    back = false;
  }
  source = undefined;
  if (
    (!quick && !link?.pathname.startsWith("/products/")) ||
    !matchMedia(motionOK).matches
  )
    return;
  const image =
    quick
      ?.closest(".ocSpread")
      ?.querySelector(
        '.ocItems [data-piece="' + quick.dataset.piece + '"] img',
      ) ||
    (quick?.closest(".card") || quick || link)?.querySelector("img") ||
    link
      ?.closest(".orbit")
      ?.querySelector('.orbitItem[aria-pressed="true"] img');
  if (!(image instanceof HTMLImageElement) || !image.complete) return;
  image.dataset.flipId = "incoming-jewel";
  source = {
    path: quick ? "quick" : link!.pathname,
    time: performance.now(),
    state: Flip.getState(image),
  };
  delete image.dataset.flipId;
}
export function arrive(path: string) {
  const from = source;
  source = undefined;
  if (!from || from.path !== path || performance.now() - from.time > 3000)
    return;
  const target = document.querySelector<HTMLImageElement>(
    path === "quick"
      ? "dialog[open] .purchase .art img"
      : ".gallery button:first-child img",
  );
  if (!target) return;
  target.dataset.flipId = "incoming-jewel";
  Flip.from(from.state, {
    targets: target,
    scale: true,
    ease: "power3.inOut",
    duration: tempo.drawer,
    fade: false,
  });
}
export function useTransitions(path: string) {
  useLayoutEffect(() => {
    const pop = () => {
      back = true;
      source = undefined;
    };
    window.addEventListener("popstate", pop);
    document.addEventListener("click", capture, true);
    return () => {
      window.removeEventListener("popstate", pop);
      document.removeEventListener("click", capture, true);
    };
  }, []);
  useLayoutEffect(() => {
    const restore = back && positions.get(path);
    back = false;
    const mm = gsap.matchMedia();
    const frame = requestAnimationFrame(() => {
      if (restore) {
        const clip = document.querySelector(".railClip");
        if (clip) clip.scrollLeft = restore.rail;
        window.scrollTo({ top: restore.top, behavior: "instant" });
        return;
      }
      if (!path.startsWith("/products/")) return;
      mm.add(motionOK, () => {
        arrive(path);
        gsap.from("main .purchase > :is(h1,p,fieldset)", {
          y: 12,
          stagger: choreography.stagger / 2,
          duration: tempo.layout,
          ease: "power3.out",
        });
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      mm.revert();
    };
  }, [path]);
}
