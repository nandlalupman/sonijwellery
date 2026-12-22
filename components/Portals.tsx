"use client";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronsLeftRight,
} from "lucide-react";
import { useEffect, useRef, useState, CSSProperties } from "react";
import { motion, useReducedMotion, AnimatePresence } from "motion/react";
import { destinations, flagship } from "@/lib/discovery";
import { ease, tempo, motionOK } from "@/lib/motion";
const doors = Object.keys(flagship);
const wall = [
  "#e9dccb",
  "#f2e6d4",
  "#dbc5ab",
  "#e4c9b6",
  "#f3eee6",
  "#eee0c8",
  "#e7e7e5",
  "#d8c6b8",
];
const label = (path: string) => path[1].toUpperCase() + path.slice(2);
export function Types() {
  return (
    <section className="typeStrip" id="discover">
      <div className="sectionTitle">
        <h2>
          Shop by <em>Jewellery</em>
        </h2>
        <Link href="/jewellery" className="line">
          View all jewellery
        </Link>
      </div>
      <div>
        {[
          "rings",
          "necklaces",
          "earrings",
          "bracelets",
          "bangles",
          "pendants",
          "sets",
          "anklets",
          "charms",
        ].map((name, i) => {
          const path = "/type/" + name;
          return (
            <Link key={name} href={path} prefetch={false}>
              <img
                src={
                  "/thumbs/" + [0, 19, 5, 12, 20, 8, 1, 16, 17][i] + "-192.webp"
                }
                loading="lazy"
                alt=""
              />
              {name === "sets" ? "Sets" : destinations[path].name}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
// Persist only the clicked arch's geometry during client navigation.
let entry: { path: string; rect: DOMRect; at: number } | undefined;
export function Entrance({ path }: { path: string }) {
  useEffect(() => {
    const source = entry;
    entry = undefined;
    if (
      !source ||
      source.path !== path ||
      performance.now() - source.at > 2500 ||
      !matchMedia(motionOK).matches
    )
      return;
    const img = new Image();
    img.alt = "";
    img.src = destinations[path].image.replace(".webp", "-arch.webp");
    const r = source.rect;
    img.style.cssText =
      "position:fixed;inset:0;z-index:35;width:100vw;height:100dvh;pointer-events:none;object-fit:cover;transform-origin:top left";
    document.body.appendChild(img);
    const animation = img.animate(
      [
        {
          transform:
            "translate(" +
            r.left +
            "px," +
            r.top +
            "px) scale(" +
            r.width / innerWidth +
            "," +
            r.height / innerHeight +
            ")",
          borderRadius: "50% 50% 0 0",
          opacity: 1,
        },
        { transform: "none", opacity: 1, borderRadius: "0%", offset: 0.65 },
        { opacity: 0, transform: "scale(1.08)" },
      ],
      { duration: 900, easing: "cubic-bezier(.22,.7,.18,1)" },
    );
    animation.onfinish = () => img.remove();
    return () => {
      animation.cancel();
      img.remove();
    };
  }, [path]);
  return null;
}
export function Portals() {
  const [index, set] = useState(1);
  const rail = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  function step(i: number) {
    const el = rail.current!,
      child = el.children[i] as HTMLElement;
    el.scrollTo({
      left: child.offsetLeft - (el.clientWidth - child.clientWidth) / 2,
      behavior: reduced ? "instant" : "smooth",
    });
    set(i);
  }
  useEffect(() => {
    const el = rail.current!;
    const measure = () => {
      const middle = el.scrollLeft + el.clientWidth / 2;
      let nearest = 0,
        distance = Infinity;
      Array.from(el.children).forEach((item, i) => {
        const e = item as HTMLElement,
          dx = Math.abs(e.offsetLeft + e.clientWidth / 2 - middle);
        if (dx < distance) {
          nearest = i;
          distance = dx;
        }
      });
      set(nearest);
    };
    const initial = requestAnimationFrame(measure);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      cancelAnimationFrame(initial);
      el.removeEventListener("scroll", measure);
    };
  }, []);
  return (
    <section className="portals" style={{ backgroundColor: wall[index] }}>
      <span className="micro">The collection gallery</span>
      <h2>
        A World of <em>Timeless Possibilities</em>
      </h2>
      <div ref={rail} className="doors">
        {doors.map((path, i) => (
          <Link
            key={path}
            href={path}
            prefetch={false}
            data-lit={index === i}
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse") set(i);
            }}
            onFocus={() => set(i)}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey) return;
              entry = {
                path,
                rect: e.currentTarget.children[0].getBoundingClientRect(),
                at: performance.now(),
              };
            }}
          >
            <div>
              <img
                src={destinations[path].image.replace(".webp", "-arch.webp")}
                loading="lazy"
                alt=""
                width="360"
                height="470"
              />
            </div>
            <span>
              {label(path)} <ArrowUpRight size={18} />
            </span>
          </Link>
        ))}
      </div>
      <div className="doorNav">
        <button
          className="round"
          aria-label="Previous collection"
          onClick={() => step((index + 7) % 8)}
        >
          <ArrowLeft />
        </button>
        <div className="doorName">
          <AnimatePresence mode="wait">
            <motion.span
              key={index}
              initial={reduced ? false : { y: 24 }}
              animate={{ y: 0 }}
              exit={reduced ? {} : { y: -24 }}
              transition={{ duration: tempo.hover, ease }}
              className="micro"
            >
              {destinations[doors[index]].name}
            </motion.span>
          </AnimatePresence>
        </div>
        <button
          className="round"
          aria-label="Next collection"
          onClick={() => step((index + 1) % 8)}
        >
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
export function CompareMetals() {
  const [split, set] = useState(50);
  return (
    <section
      className="dual"
      aria-label="Compare jewellery finishes"
      style={{ "--divide": split + "%" } as CSSProperties}
    >
      <div className="dualToggle">
        {["Gold", "Silver"].map((s, i) => (
          <button
            key={s}
            aria-pressed={i ? split < 50 : split >= 50}
            onClick={() => set(i ? 1 : 99)}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="metals">
        {["gold", "silver"].map((s, i) => (
          <div
            key={s}
            className={"metalSide " + s}
            style={{
              filter:
                "brightness(" +
                (1 - Math.max(0, i ? split - 50 : 50 - split) * 0.004) +
                ")",
            }}
          >
            <img
              loading="lazy"
              src={"/campaign/" + s + ".webp"}
              alt={s + " tone design study"}
            />
            <div>
              <span className="micro">0{i + 1} / Colour studies</span>
              <h2>{i ? "Silver" : "Gold"}</h2>
            </div>
          </div>
        ))}
        <div className="handle">
          <ChevronsLeftRight />
        </div>
        <input
          type="range"
          min="1"
          max="99"
          aria-label="Gold and silver comparison"
          aria-valuetext={split + "% gold tone"}
          value={split}
          onChange={(e) => set(+e.target.value)}
        />
      </div>
      <div className="dualLinks">
        <Link className="line" href="/gold">
          Shop Gold <ArrowUpRight size={16} />
        </Link>
        <span>Concept finishes</span>
        <Link className="line" href="/silver">
          Shop Silver <ArrowUpRight size={16} />
        </Link>
      </div>
    </section>
  );
}
