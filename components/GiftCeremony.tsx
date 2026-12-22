"use client";

import { useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, RotateCcw, Gift as GiftIcon } from "lucide-react";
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
          let open = false;
          let animation: gsap.core.Tween | undefined;
          function update(opening: boolean) {
            open = opening;
            setOpened(opening);
          }
          const timeline = gsap
            .timeline({ paused: true, defaults: { ease: "power2.inOut" } })
            .fromTo(
              ".gzScene",
              { scale: 0.94 },
              { scale: 1, duration: 0.67 },
              0,
            )
            .to(
              ".gzLidFront img",
              {
                filter: "brightness(1.6)",
                duration: 0.25,
                yoyo: true,
                repeat: 1,
              },
              0.2,
            )
            .to(
              ".gzBow",
              { rotation: -22, scale: 1.18, yPercent: 8, duration: 0.4 },
              0.53,
            )
            .to(".gzBow", { yPercent: -95, autoAlpha: 0, duration: 0.44 }, 0.88)
            .to(
              ".gzCross",
              {
                rotation: 10,
                xPercent: -94,
                yPercent: 33,
                autoAlpha: 0,
                duration: 0.72,
              },
              0.78,
            )
            .to(
              ".gzBand",
              { rotation: -5, xPercent: -260, autoAlpha: 0, duration: 0.68 },
              0.73,
            )
            .to(".gzLid", { rotationX: 112, duration: 1.13 }, 1.12)
            .to(
              ".gzBox",
              { yPercent: 20, rotationZ: -10, rotationX: 40, duration: 1.15 },
              1.1,
            )
            .to(
              ".gzTissue",
              { scaleX: 0.06, opacity: 0, duration: 0.64, stagger: 0.08 },
              1.5,
            )
            .to(".gzInner", { filter: "brightness(1)", duration: 0.6 }, 1.5)
            .to(
              ".gzJewel",
              { z: 36, rotationX: -19, scale: 1.14, duration: 0.8 },
              1.86,
            )
            .fromTo(
              ".gzNote",
              { rotationX: 82, yPercent: 30, autoAlpha: 0 },
              { rotationX: 0, yPercent: 0, autoAlpha: 1, duration: 0.66 },
              2.17,
            )
            .fromTo(
              ".gzFootnote",
              { clipPath: "inset(0 100% 0 0)" },
              { clipPath: "inset(0 0% 0 0)", duration: 0.64 },
              2.34,
            );
          update(false);
          if (!compact && !reduced) {
            ScrollTrigger.create({
              trigger: root,
              start: "top top",
              end: () =>
                "+=" +
                (large
                  ? Math.max(200, root.offsetHeight - innerHeight)
                  : Math.min(230, innerHeight * 0.26)),
              onUpdate: (self) => {
                if (manual) return;
                timeline.progress(self.progress);
                if (open !== self.progress > 0.62) update(self.progress > 0.62);
              },
            });
          }
          toggle.current = () => {
            manual = true;
            update(!open);
            animation?.kill();
            if (reduced) timeline.progress(open ? 1 : 0);
            else
              animation = gsap.to(timeline, {
                progress: open ? 1 : 0,
                duration: Math.max(
                  0.45,
                  Math.abs((open ? 1 : 0) - timeline.progress()) *
                    (open ? 2.3 : 1.16),
                ),
                ease: "none",
              });
          };
          return () => {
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
          aria-label={opened ? "Close the box" : "Open the gift"}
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
                    src="/images/wordmark.png"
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
          <span className="gzOpenHint micro">
            {opened ? <RotateCcw size={16} /> : <GiftIcon size={17} />}
            {opened ? "Close the box" : "Open the gift"}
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
