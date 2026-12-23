"use client";
import Link from "next/link";
import { useLayoutEffect, useRef, type ReactNode } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { picture } from "@/lib/catalogue";
import {
  motionOK,
  stageMotion,
  onApproach,
  tempo,
  choreography,
} from "@/lib/motion";
gsap.registerPlugin(ScrollTrigger);

function useStory(build: (tl: gsap.core.Timeline) => void, small = false) {
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current!,
      stage = el.firstElementChild as HTMLElement;
    return onApproach(el, () => {
      const mm = gsap.matchMedia();
      mm.add(
        { rich: stageMotion, animate: motionOK },
        (ctx) => {
          const rich = ctx.conditions?.rich;
          if (!rich && !small) {
            el.querySelectorAll("figure").forEach((item) =>
              gsap.from(item, {
                y: 15,
                opacity: 0.68,
                duration: tempo.layout,
                scrollTrigger: { trigger: item, start: "top 88%", once: true },
              }),
            );
            return;
          }
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: el,
              start: () =>
                rich
                  ? "top 70px"
                  : "top " +
                    (innerWidth <= 700
                      ? Math.min(325, innerHeight * 0.4)
                      : Math.max(
                          65,
                          (innerHeight - stage.offsetHeight) * 0.5 + 55,
                        )) +
                    "px",
              end: () =>
                "+=" +
                (rich
                  ? Math.max(1, el.offsetHeight - stage.offsetHeight)
                  : innerWidth <= 700
                    ? Math.min(246, innerHeight * 0.3)
                    : Math.min(300, stage.offsetHeight * 0.5)),
              invalidateOnRefresh: true,
              scrub: rich ? 0.58 : 0.28,
            },
          });
          build(tl);
        },
        el,
      );
      return () => mm.revert();
    });
  }, [build, small]);
  return ref;
}
const studies = [
  [
    "sketch",
    "The Inspiration",
    "A ring begins with a line. See how a curve frames the centre of the design.",
  ],
  [
    "relief",
    "The Detail",
    "Light catches the raised edge of a leaf and traces each engraved vein.",
  ],
  [
    2,
    "The Form",
    "A row of sculpted leaves follows the curve of the Alloro Cuff.",
  ],
  [
    0,
    "The Timeless Piece",
    "Look closely at the Aurelia Ring. Small leaves gather around its centre.",
  ],
] as const;
function craftSequence(tl: gsap.core.Timeline) {
  tl.to(".craftFrame", { backgroundColor: "#201816", duration: 4 }, 0).fromTo(
    ".craftRule i",
    { scaleX: 0.08 },
    { scaleX: 1, duration: 3.5 },
    0.15,
  );
  studies.forEach((_, i) => {
    const sel = ".craftPanel" + i;
    tl.to(
      sel + " img",
      { scale: i < 2 ? 1.105 : 1.055, yPercent: -2, duration: 1.24 },
      Math.max(0, i - 0.22),
    );
    if (!i) return;
    tl.to(".craftPanel" + (i - 1), { opacity: 0, duration: 0.38 }, i - 0.26)
      .fromTo(sel, { opacity: 0 }, { opacity: 1, duration: 0.38 }, i - 0.26)
      .fromTo(
        sel + " figcaption",
        { clipPath: "inset(0 0 94% 0)", y: 12 },
        { clipPath: "inset(0 0 -4% 0)", y: 0, duration: 0.33 },
        i - 0.14,
      );
  });
}
export function Craft() {
  const ref = useStory(craftSequence);
  return (
    <section ref={ref} className="craft study">
      <div className="craftFrame">
        <div className="craftTitle">
          <span className="micro">Our World</span>
          <h2>
            The Art of <em>Timelessness</em>
          </h2>
          <div className="craftRule">
            <i />
          </div>
        </div>
        {studies.map(([image, title, copy], i) => (
          <figure className={"craftPanel craftPanel" + i} key={title}>
            <div>
              <img
                alt={
                  [
                    "Ring design study",
                    "Engraved leaf detail",
                    "Alloro Cuff",
                    "Aurelia Ring",
                  ][i]
                }
                loading="lazy"
                src={picture(image)}
              />
            </div>
            <figcaption>
              <span className="micro">0{i + 1} / 04</span>
              <h3>{title}</h3>
              <p>{copy}</p>
            </figcaption>
          </figure>
        ))}
        <Link className="line" href="/about">
          About BELZARELLE
        </Link>
      </div>
    </section>
  );
}
function boxSequence(tl: gsap.core.Timeline) {
  tl.fromTo(
    ".lid",
    { rotateX: 0 },
    { rotateX: 105, duration: 0.31, ease: "power2.inOut" },
    0.29,
  )
    .fromTo(
      ".lid img",
      { filter: "brightness(.85)" },
      { filter: "brightness(1.7)", duration: 0.09, yoyo: true, repeat: 1 },
      0.08,
    )
    .fromTo(
      ".boxBase > img",
      { y: 15, scale: 0.72, autoAlpha: 0 },
      { y: 0, scale: 1.14, autoAlpha: 1, duration: 0.2 },
      0.5,
    )
    .fromTo(
      ".ringMacro",
      { clipPath: "inset(50% 50% round 50%)", scale: 0.88 },
      { clipPath: "inset(0% 0% round 0%)", scale: 1, duration: 0.17 },
      0.64,
    )
    .fromTo(
      ".stationery",
      { clipPath: "inset(0 100% 0 0)" },
      { clipPath: "inset(0 0% 0 0)", duration: 0.14 },
      0.77,
    )
    .to(".signatureText em", { color: "#805834", duration: 0.75 }, 0.25)
    .to(".packageWords span:first-child", { opacity: 0, duration: 0.06 }, 0.29)
    .fromTo(
      ".packageWords span:nth-child(2)",
      { opacity: 0 },
      { opacity: 1, duration: 0.07 },
      0.35,
    )
    .to(".packageWords span:nth-child(2)", { opacity: 0, duration: 0.06 }, 0.63)
    .fromTo(
      ".packageWords span:last-child",
      { opacity: 0 },
      { opacity: 1, duration: 0.07 },
      0.7,
    );
}
export function Unwrap() {
  const ref = useStory(boxSequence, true);
  return (
    <section className="unwrap" ref={ref}>
      <div className="signatureStage">
        <div className="package">
          <div className="boxBase">
            <img
              loading="lazy"
              src={picture(7)}
              alt="Notte ring in a black presentation box"
            />
            <div className="lid">
              <img src={pictureLogo} loading="lazy" alt="BZ" />
            </div>
          </div>
          <div className="ringMacro">
            <img src={picture(7)} loading="lazy" alt="Notte ring detail" />
          </div>
        </div>
        <div className="signatureText">
          <span className="micro">The signature box</span>
          <h2>
            An Experience Worth <em>Unwrapping.</em>
          </h2>
          <div className="packageWords">
            <span>Beautifully presented.</span>
            <span>Thoughtfully revealed.</span>
            <span>Made to be remembered.</span>
          </div>
          <img
            className="stationery"
            src={picture("gift")}
            loading="lazy"
            alt="Black satin ribbon and ivory stationery"
          />
        </div>
      </div>
    </section>
  );
}
const pictureLogo = "/images/monogram.png";

export function PageTurn({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = root.current!;
    return onApproach(el, () => {
      const mm = gsap.matchMedia();
      mm.add(stageMotion, () => {
        const panels = Array.from(el.children);
        panels.slice(1).forEach((panel, i) => {
          const previous = panels[i];
          const tl = gsap.timeline({
            defaults: { ease: "none" },
            scrollTrigger: {
              trigger: panel,
              start: "top 94%",
              end: "top 70px",
              scrub: 0.62,
              invalidateOnRefresh: true,
            },
          });
          tl.to(previous, { scale: 0.955, opacity: 0.76, duration: 1 }, 0)
            .from(
              panel.querySelectorAll("img"),
              { scale: 1.065, yPercent: 2, duration: 0.9 },
              0,
            )
            .from(
              panel.querySelectorAll("h2"),
              {
                y: 20,
                clipPath: "inset(0 0 55% 0)",
                duration: 0.5,
                stagger: choreography.stagger,
              },
              0.14,
            );
        });
      });
      return () => mm.revert();
    });
  }, []);
  return (
    <div className="chapters" ref={root}>
      {children}
    </div>
  );
}
