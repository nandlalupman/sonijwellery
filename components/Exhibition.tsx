"use client";
import { useState, useRef, useLayoutEffect, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Plus, Minus } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { commerce, picture, productUrl, money } from "@/lib/catalogue";
import { destinations, tone } from "@/lib/discovery";
import { ease, tempo, motionOK, largeMotion, choreography } from "@/lib/motion";
import { useShop } from "@/lib/store";
gsap.registerPlugin(ScrollTrigger);
export function SalonIntro({
  path,
  first,
  last,
  story,
}: {
  path: string;
  first: string;
  last: string;
  story: string;
}) {
  const root = useRef<HTMLElement>(null);
  const room = destinations[path],
    image =
      path === "/festive"
        ? "/campaign/festive.webp"
        : path === "/unisex"
          ? "/campaign/silver.webp"
          : room.image;
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(
      motionOK,
      () => {
        gsap.from(".salonShot img", {
          scale: 1.12,
          duration: tempo.cinema,
          ease: "power3.out",
        });
        gsap.from(".salonCopy h1 span", {
          clipPath: "inset(0% 0% 100% 0%)",
          stagger: 0.13,
          duration: tempo.title,
          ease: "power2.out",
        });
      },
      root,
    );
    return () => mm.revert();
  }, []);
  return (
    <section ref={root} className={"salonIntro" + (story ? "" : " short")}>
      <div className="salonCopy">
        <p className="micro">
          {first === room.name ? "BELZARELLE" : room.name}
        </p>
        <h1>
          <span>{first}</span>{" "}
          <span>
            <em>{last}</em>
          </span>
        </h1>
        {story && <p>{story}</p>}
        <a href="#pieces" className="line">
          Explore the pieces
        </a>
      </div>
      <div className="salonShot">
        <img
          src={image}
          alt={room.name + " campaign concept"}
          width={624}
          height={624}
        />
      </div>
    </section>
  );
}
export function Rail({ path }: { path: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLElement>(null);
  const museum = path === "/antique";
  const reduced = useReducedMotion();
  const list = commerce.list(path).slice(0, 6);
  useLayoutEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(largeMotion, () => {
      const rail = ref.current!,
        el = root.current!;
      el.classList.add("pan");
      const distance = () => rail.scrollWidth - rail.clientWidth;
      const measure = () => {
        el.style.height =
          innerHeight +
          Math.ceil(Math.max(0, distance()) / choreography.railRatio) +
          "px";
      };
      measure();
      const cases = Array.from(rail.querySelectorAll("a"));
      const trigger = ScrollTrigger.create({
        onRefreshInit: measure,
        invalidateOnRefresh: true,
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (t) => {
          rail.scrollLeft = distance() * t.progress;
          if (museum)
            cases.forEach((link, i) => {
              const d = gsap.utils.clamp(
                -1,
                1,
                i - (cases.length - 1) * t.progress,
              );
              link.style.transform =
                "perspective(1100px) translateZ(" +
                -90 * Math.abs(d) +
                "px) rotateY(" +
                -9 * d +
                "deg)";
            });
        },
      });
      return () => {
        trigger.kill();
        el.style.removeProperty("height");
        cases.forEach((link) => link.style.removeProperty("transform"));
        el.classList.remove("pan");
        rail.scrollLeft = 0;
      };
    });
    return () => mm.revert();
  }, [museum]);
  const [index, set] = useState(0);
  function move(n: number) {
    const el = root.current!,
      rail = ref.current!;
    const ratio = n / (list.length - 1);
    if (el.classList.contains("pan"))
      window.scrollTo({
        top:
          scrollY +
          el.getBoundingClientRect().top +
          (el.offsetHeight - innerHeight) * ratio,
        behavior: "smooth",
      });
    else
      rail.scrollTo({
        left: (rail.scrollWidth - rail.clientWidth) * ratio,
        behavior: reduced ? "instant" : "smooth",
      });
  }
  return (
    <section className="exhibition" ref={root}>
      <div>
        <div className="sectionTitle">
          <h2>{museum ? "The Time Gallery" : "After Dark"}</h2>
          <div className="flex gap-2">
            <button
              aria-label="Previous exhibit"
              className="round"
              onClick={() => move((index + list.length - 1) % list.length)}
            >
              <ArrowLeft />
            </button>
            <button
              aria-label="Next exhibit"
              className="round"
              onClick={() => move((index + 1) % list.length)}
            >
              <ArrowRight />
            </button>
          </div>
        </div>
        <div
          className="cases"
          ref={ref}
          onScroll={(e) => {
            const rail = e.currentTarget;
            set(
              Math.round(
                ((list.length - 1) * rail.scrollLeft) /
                  (rail.scrollWidth - rail.clientWidth),
              ),
            );
          }}
        >
          {list.map((item, i) => (
            <Link
              prefetch={false}
              href={productUrl(item)}
              key={item.id}
              data-lit={index === i}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible")) move(i);
              }}
            >
              <div>
                <img loading="lazy" src={picture(item.id || "0-sm")} alt="" />
              </div>
              <span className="micro">
                0{i + 1} / {tone(item.id)}
              </span>
              <h3>{item.name}</h3>
              <span>{money(item.price)} · Sample</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
export function Inspect({ path }: { path: string }) {
  const ids = path === "/antique" ? [0, 2, 7] : [0, 3, 7];
  const [selected, select] = useState(0);
  const [zoom, set] = useState(1.4);
  const p = commerce.lookup(ids[selected]);
  return (
    <section className="inspect">
      <div
        tabIndex={0}
        role="group"
        aria-label="Move over the design or use arrow keys to inspect details"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--focus",
            ((e.clientX - r.x) * 100) / r.width +
              "% " +
              ((e.clientY - r.y) * 100) / r.height +
              "%",
          );
        }}
        onKeyDown={(e) => {
          const stops: Record<string, string> = {
            ArrowUp: "50% 15%",
            ArrowDown: "50% 85%",
            ArrowRight: "85% 50%",
            ArrowLeft: "15% 50%",
            Home: "50% 50%",
          };
          if (stops[e.key]) {
            e.preventDefault();
            e.currentTarget.style.setProperty("--focus", stops[e.key]);
          }
        }}
      >
        <img
          loading="lazy"
          src={
            p.id === 2
              ? picture("relief")
              : p.id === 7
                ? "/campaign/antique.webp"
                : picture(p.id)
          }
          style={{ scale: zoom }}
          alt={p.name + " design study"}
        />
      </div>
      <article>
        <span className="micro">Through the loupe</span>
        <h2>{p.name}</h2>
        <p>{p.description}</p>
        <p className="note">
          Concept study · {tone(p.id)}. No verified antique origin, condition or
          material record.
        </p>
        <div className="flex gap-3 my-5 items-center">
          <button
            className="round"
            aria-label="Reduce detail"
            onClick={() => set(Math.max(1, zoom - 0.4))}
          >
            <Minus />
          </button>
          {zoom.toFixed(1)}×
          <button
            className="round"
            aria-label="Magnify detail"
            onClick={() => set(Math.min(3, zoom + 0.4))}
          >
            <Plus />
          </button>
        </div>
        <div className="samples">
          {ids.map((id, i) => (
            <button
              key={id}
              aria-pressed={selected === i}
              onClick={() => select(i)}
            >
              <img
                src={picture(id || "0-sm")}
                loading="lazy"
                alt={"Inspect " + commerce.lookup(id).name}
              />
            </button>
          ))}
        </div>
        <Link href={productUrl(p)} className="line">
          View piece
        </Link>
      </article>
    </section>
  );
}
const titles: Record<string, string> = {
  rings: "The Circle of Eternity",
  necklaces: "Lines of Grace",
  earrings: "A Beautiful Pair",
  bracelets: "The Art of Adornment",
  bangles: "Circles of Heritage",
  pendants: "Small Objects, Deep Meaning",
  sets: "Perfectly Composed",
  anklets: "A Delicate Rhythm",
  charms: "A Little Keepsake",
};
export function TypeHero({ path }: { path: string }) {
  const kind = path.split("/")[2],
    room = destinations[path];
  const [offset, change] = useState(0);
  const reduced = useReducedMotion();
  const mode =
    kind.includes("ring") && !kind.includes("earring") ? "rings" : kind;
  const ids = room.ids.slice(0, 3);
  const show = useShop((s) => s.show);
  return (
    <section className={"typeHero kind-" + mode}>
      <div>
        <span className="micro">{room.name}</span>
        <h1>{titles[kind] || room.name}</h1>
        <a className="line" href="#pieces">
          Shop {room.name}
        </a>
      </div>
      <div className="typeStage">
        {["necklaces", "pendants", "chokers"].includes(kind) && (
          <svg
            viewBox="0 0 400 400"
            fill="none"
            stroke="currentColor"
            aria-hidden="true"
          >
            <motion.path
              d="M75 0 Q200 495 325 0"
              initial={reduced ? false : { pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5 }}
            />
          </svg>
        )}
        <AnimatePresence mode="popLayout">
          {ids.map((_, i) => {
            const p = commerce.lookup(ids[(i + offset) % ids.length]);
            const angle = i - (ids.length - 1) / 2;
            const x = mode === "bangles" ? 0 : angle * 90;
            const y =
              mode === "bangles"
                ? angle * 45
                : mode === "sets"
                  ? i
                    ? 36
                    : -15
                  : -Math.abs(angle) * 24;
            return (
              <motion.button
                aria-label={"Preview " + p.name}
                key={p.id}
                onClick={() => show(p.id)}
                initial={
                  reduced
                    ? false
                    : {
                        opacity: 0,
                        y: kind === "pendants" ? -50 : 40,
                        rotate: -16,
                      }
                }
                animate={{
                  x: x + "%",
                  y: y + "%",
                  rotate:
                    angle *
                    (mode === "bracelets" ? 26 : mode === "rings" ? 15 : 0),
                  scale: angle === 0 ? 1 : 0.84,
                  opacity: 1,
                }}
                transition={{
                  duration: reduced ? 0 : tempo.title,
                  ease,
                  delay: reduced ? 0 : i * 0.08,
                }}
              >
                <img src={picture(p.id || "0-sm")} alt="" />
              </motion.button>
            );
          })}
        </AnimatePresence>
        {ids.length > 1 && (
          <button
            className="round"
            aria-label="Rotate selection"
            onClick={() => change((offset + 1) % ids.length)}
          >
            <ArrowRight />
          </button>
        )}
      </div>
    </section>
  );
}
export function Surface({ silver }: { silver: boolean }) {
  const el = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const mm = gsap.matchMedia();
    mm.add(largeMotion, () => {
      const target = el.current!;
      let disposed = false,
        stop: (() => void) | undefined;
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          observer.disconnect();
          import("./SurfaceGL")
            .then(({ ribbon }) => {
              if (!disposed) stop = ribbon(target, silver);
            })
            .catch(() => {});
        },
        { rootMargin: "250px" },
      );
      observer.observe(target);
      return () => {
        disposed = true;
        observer.disconnect();
        stop?.();
      };
    });
    return () => mm.revert();
  }, [silver]);
  const p = commerce.lookup(silver ? 12 : 5);
  return (
    <div ref={el} className="surface">
      <img src={picture(p.id)} alt={p.name} loading="lazy" />
      <Link className="line" href={productUrl(p)}>
        Discover {p.name}
      </Link>
    </div>
  );
}
