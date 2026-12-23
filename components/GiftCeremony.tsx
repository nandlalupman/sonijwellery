"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { desktop, onApproach } from "@/lib/motion";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

function SatinBow() {
  const id = useId().replaceAll(":", "");
  return (
    <svg className="gzBow" viewBox="0 0 220 170" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2=".65" y2="1">
          <stop stopColor="#151311" />
          <stop offset=".27" stopColor="#59524d" />
          <stop offset=".48" stopColor="#191512" />
          <stop offset=".8" stopColor="#090705" />
          <stop offset="1" stopColor="#393331" />
        </linearGradient>
      </defs>
      {[false, true].map((flip) => (
        <g
          key={String(flip)}
          transform={flip ? "translate(220) scale(-1 1)" : undefined}
        >
          <path
            fill={"url(#" + id + ")"}
            d="M110 80C62 84 52 149 15 141L35 156L39 168C69 158 67 105 110 93Z"
          />
          <path
            fill={"url(#" + id + ")"}
            d="M112 85C94 31 27 -16 12 22C-8 87 62 76 112 91Z"
          />
          <path
            fill="#0e0d0d"
            d="M106 83C45 39 18 35 14 48C13 72 57 69 106 83Z"
          />
        </g>
      ))}
      <rect
        x="93"
        y="67"
        width="34"
        height="32"
        rx="8"
        fill={"url(#" + id + ")"}
        transform="rotate(14 110 83)"
      />
    </svg>
  );
}

export function GiftCeremony({
  compact = false,
  message = "",
}: {
  compact?: boolean;
  message?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const toggle = useRef<() => void>(() => {});
  const [opened, setOpened] = useState(false);
  const Heading = compact ? "h2" : "h1";
  useLayoutEffect(() => {
    const root = ref.current!;
    const setup = () => {
      const media = gsap.matchMedia();
      media.add(
        {
          all: "all",
          reduced: "(prefers-reduced-motion:reduce)",
          large: desktop + " and (min-height:650px)",
        },
        (ctx) => {
          const reduced = ctx.conditions?.reduced;
          const large = ctx.conditions?.large;
          let manual = false;
          let previous = 0;
          let idle: gsap.core.Tween | undefined;
          let inView = false;
          let open = false;
          let animation: gsap.core.Tween | undefined;
          function update(opening: boolean) {
            open = opening;
            setOpened(opening);
          }
          const timeline = gsap
            .timeline({ paused: true, defaults: { ease: "power2.inOut" } })
            .to(
              ".gzLidFront img",
              {
                filter: "brightness(1.55)",
                duration: 0.07,
                repeat: 1,
                yoyo: true,
              },
              0.01,
            )
            .to(
              ".gzBow",
              { rotation: -18, scale: 1.13, yPercent: 9, duration: 0.09 },
              0.15,
            )
            .to(
              ".gzBow",
              { yPercent: -100, autoAlpha: 0, duration: 0.11 },
              0.24,
            )
            .to(
              ".gzCross",
              {
                rotation: 12,
                xPercent: -94,
                yPercent: 35,
                autoAlpha: 0,
                duration: 0.16,
              },
              0.19,
            )
            .to(
              ".gzBand",
              { rotation: -6, xPercent: -260, autoAlpha: 0, duration: 0.14 },
              0.21,
            )
            .to(".gzLid", { rotationX: 112, duration: 0.25 }, 0.35)
            .to(
              ".gzBox",
              { yPercent: 20, rotationZ: -10, rotationX: 40, duration: 0.25 },
              0.35,
            )
            .to(
              ".gzTissue",
              { scaleX: 0.05, opacity: 0, duration: 0.17, stagger: 0.03 },
              0.6,
            )
            .to(".gzInner", { filter: "brightness(1)", duration: 0.18 }, 0.6)
            .to(
              ".gzJewel",
              { z: 36, rotationX: -19, scale: 1.14, duration: 0.19 },
              0.8,
            )
            .to(
              ".gzJewel",
              {
                filter: "brightness(1.22)",
                duration: 0.09,
                repeat: 1,
                yoyo: true,
              },
              0.81,
            )
            .to(".gzIntro em", { color: "#79562d", duration: 0.35 }, 0.62)
            .fromTo(
              ".gzNote",
              { rotationX: 82, yPercent: 30, autoAlpha: 0 },
              { rotationX: 0, yPercent: 0, autoAlpha: 1, duration: 0.19 },
              0.81,
            )
            .to(
              ".gzFootnote",
              { clipPath: "inset(0 0% 0 0)", duration: 0.16 },
              0.84,
            );
          const draw = (amount: number) => {
            timeline.progress(amount);
            if (open !== amount > 0.62) update(amount > 0.62);
          };
          function playTo(target: number) {
            idle?.kill();
            animation?.kill();
            if (reduced) {
              draw(target);
              return;
            }
            animation = gsap.to(timeline, {
              progress: target,
              duration: Math.max(
                0.22,
                Math.abs(target - timeline.progress()) * (target ? 2.6 : 1.25),
              ),
              ease: "none",
              onUpdate: () => {
                if (open !== timeline.progress() > 0.62)
                  update(timeline.progress() > 0.62);
              },
            });
          }
          // A visitor who stops scrolling still sees the whole presentation.
          // Scroll can advance it faster and takes over immediately in reverse.
          function settle() {
            idle?.kill();
            if (inView && !manual && timeline.progress() < 1)
              idle = gsap.delayedCall(0.7, () => playTo(1));
          }
          update(false);
          if (!reduced) {
            const stage = root.querySelector<HTMLElement>(".gzOpening")!;
            const heading = root.querySelector(".gzIntro :is(h1,h2)")!;
            gsap.fromTo(
              heading,
              { clipPath: "inset(0 -3% 96% -3%)", y: 12 },
              {
                clipPath: "inset(-10% -3% -12% -3%)",
                y: 0,
                duration: 0.68,
                ease: "power3.out",
                scrollTrigger: {
                  trigger: heading,
                  start: "top 90%",
                  once: true,
                },
              },
            );
            const sync = (t: ScrollTrigger) => {
              const next = t.progress;
              if (next === previous) return;
              const backwards = next < previous;
              previous = next;
              manual = false;
              idle?.kill();
              if (backwards || next >= timeline.progress()) {
                animation?.kill();
                animation = gsap.to(timeline, {
                  progress: next,
                  duration: Math.min(
                    0.62,
                    0.21 + Math.abs(timeline.progress() - next) * 0.48,
                  ),
                  ease: "power2.out",
                  onUpdate: () => {
                    const revealed = timeline.progress() > 0.62;
                    if (open !== revealed) update(revealed);
                  },
                });
              }
              if (!backwards) settle();
            };
            ScrollTrigger.create({
              trigger: root,
              start: () =>
                "top " +
                (innerWidth <= 700
                  ? innerHeight * 0.41
                  : Math.max(100, innerHeight - stage.offsetHeight * 0.82)) +
                "px",
              end: "bottom 10%",
              onEnter: () => {
                inView = true;
                settle();
              },
              onLeave: () => {
                inView = false;
                idle?.kill();
                animation?.kill();
                draw(1);
              },
              onEnterBack: () => {
                inView = true;
                manual = false;
                draw(1);
              },
              onLeaveBack: () => {
                inView = false;
                manual = false;
                playTo(0);
              },
            });
            ScrollTrigger.create({
              trigger: root,
              start: () =>
                large
                  ? "top 70px"
                  : "top " +
                    (innerWidth <= 700
                      ? Math.min(310, innerHeight * 0.37)
                      : Math.max(
                          66,
                          (innerHeight - stage.offsetHeight) * 0.5 + 50,
                        )) +
                    "px",
              end: () =>
                "+=" +
                (large
                  ? Math.max(
                      180,
                      (root.offsetHeight - stage.offsetHeight) * 0.86,
                    )
                  : innerWidth <= 700
                    ? Math.min(238, innerHeight * 0.28)
                    : Math.min(255, stage.offsetHeight * 0.4)),
              invalidateOnRefresh: true,
              onRefresh: sync,
              onUpdate: sync,
            });
          }
          toggle.current = () => {
            manual = true;
            playTo(open ? 0 : 1);
          };
          return () => {
            idle?.kill();
            animation?.kill();
            toggle.current = () => {};
          };
        },
        root,
      );
      return () => media.revert();
    };
    return compact ? onApproach(root, setup) : setup();
  }, [compact]);
  return (
    <section
      className={"gzCeremony" + (compact ? " gzCompact" : "")}
      ref={ref}
      aria-label="The art of gifting"
    >
      <div className="gzOpening">
        <div className="gzIntro">
          <span className="micro">The Art of Gifting</span>
          <Heading>
            Some Gifts <em>Become Memories.</em>
          </Heading>
          <p>
            Discover thoughtful treasures for the moments and people that
            matter.
          </p>
          {compact ? (
            <Link className="line" href="/gifting">
              Discover gifting <ArrowRight size={17} />
            </Link>
          ) : (
            <div className="gzLinks">
              <a href="#gift-finder" className="btn">
                Find a gift <ArrowRight />
              </a>
              <a href="#gift-studio" className="line">
                Build a gift box
              </a>
            </div>
          )}
        </div>
        <button
          type="button"
          className="gzOpen"
          onClick={() => toggle.current()}
          aria-label={opened ? "Rewrap the gift" : "Unwrap the gift"}
          aria-expanded={opened}
        >
          <span className="gzScene" aria-hidden="true">
            <span className="gzPlinth" />
            <span className="gzBox">
              <span className="gzInner">
                <span className="gzTissue" />
                <span className="gzTissue" />
                <img
                  className="gzJewel"
                  src="/thumbs/0-480.webp"
                  width="600"
                  height="600"
                  alt=""
                  loading={compact ? "lazy" : "eager"}
                />
              </span>
              <span className="gzLid">
                <span className="gzLidFront">
                  <img
                    src="/images/monogram.png"
                    width="203"
                    height="202"
                    alt=""
                  />
                  <span className="gzCross" />
                  <span className="gzBand" />
                  <SatinBow />
                </span>
                <span className="gzLidBack">
                  <img
                    src="/images/belzarelle.svg"
                    width="580"
                    height="104"
                    alt=""
                  />
                </span>
              </span>
            </span>
            <span className="gzNote">
              <img src="/images/monogram.png" width="203" height="202" alt="" />
              {message.trim() ? (
                <span className="gzPersonal">{message.trim()}</span>
              ) : (
                <>
                  For you,
                  <br />
                  with love.
                </>
              )}
            </span>
          </span>
        </button>
        <span className="gzFootnote micro" aria-hidden="true">
          Aurelia Ring · Design study
        </span>
      </div>
    </section>
  );
}

export function GiftPreview() {
  return <GiftCeremony compact />;
}
