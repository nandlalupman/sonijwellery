"use client";
import Link from "next/link";
import { useRef, useState, useLayoutEffect, type CSSProperties } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { gsap } from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "motion/react";
import manifest from "@/lib/photographs.json";
import {
  largeMotion,
  motionOK,
  tempo,
  spring,
  choreography,
  onApproach,
} from "@/lib/motion";
gsap.registerPlugin(Flip, ScrollTrigger);
export const folio = Object.fromEntries(manifest.map((p) => [p.id, p]));
export const orbitPhotos = manifest
  .filter((p) => p.usage.includes("Orbit"))
  .map((p) => p.id);
const chapters = [
  { name: "A flower in hand", ids: [15, 1, 11], path: "/statement" },
  { name: "The engraved line", ids: [9, 6, 4], path: "/antique" },
  { name: "A touch of red", ids: [2, 5, 3], path: "/traditional" },
  { name: "In the sunlight", ids: [17, 7, 14], path: "/everyday" },
  { name: "Satin & petals", ids: [8, 10, 16], path: "/gold" },
  { name: "The reference book", ids: [12, 13], path: "/gifting" },
];
const routes: Record<string, number[]> = {
  "/antique": [9, 6, 4],
  "/traditional": [10, 3, 5],
  "/wedding": [15, 2, 4],
  "/statement": [1, 11, 8],
  "/everyday": [7, 14, 17],
  "/gold": [8, 9, 17],
  "/gifting": [16, 1, 2],
};
export function Plate({
  id,
  small = false,
  eager = false,
}: {
  id: number;
  small?: boolean;
  eager?: boolean;
}) {
  const p = folio[id],
    src = "/portraits/" + id,
    [width, height] = p.resolution.split("x").map(Number);
  return (
    <img
      className="plate"
      draggable={false}
      width={width}
      height={height}
      src={src + (small ? "-sm" : "") + ".webp"}
      srcSet={
        small
          ? undefined
          : src + "-sm.webp 480w, " + src + ".webp " + width + "w"
      }
      sizes={eager ? "100vw" : "(max-width:700px) 92vw, 46vw"}
      loading={eager ? "eager" : "lazy"}
      alt={p.alt}
      style={{ "--wide": p.desktop, "--narrow": p.mobile } as CSSProperties}
    />
  );
}
type ViewerProps = {
  id: number;
  ids: number[];
  close: () => void;
  change: (id: number) => void;
};
export function Viewer({ id, ids, close, change }: ViewerProps) {
  const modal = useRef<HTMLDialogElement>(null),
    reduced = useReducedMotion();
  const move = (d: number) =>
    change(ids[(ids.indexOf(id) + d + ids.length) % ids.length]);
  useLayoutEffect(() => {
    const dialog = modal.current!,
      source = document.activeElement?.querySelector("img");
    dialog.showModal();
    const target = dialog.querySelector("img")!;
    let tween: gsap.core.Tween | undefined;
    if (source && matchMedia(motionOK).matches) {
      const vars = Flip.fit(target, source, { scale: true, getVars: true });
      if (vars)
        tween = gsap.from(target, {
          ...vars,
          duration: tempo.drawer,
          ease: "power3.out",
        });
    }
    return () => {
      tween?.kill();
      dialog.close();
    };
  }, []);
  return (
    <dialog
      className="portraitViewer"
      ref={modal}
      aria-label="Ring portraits"
      onCancel={close}
      data-lenis-prevent
      onKeyDown={(e) => {
        e.stopPropagation();
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
    >
      <button
        className="round dismissPortrait"
        onClick={close}
        aria-label="Close portrait"
      >
        <X />
      </button>
      <motion.div
        key={id}
        drag={reduced ? false : "x"}
        dragConstraints={{ left: 0, right: 0 }}
        dragElastic={0.22}
        onDragEnd={(_, info) => {
          if (Math.abs(info.offset.x) > 50) move(-Math.sign(info.offset.x));
        }}
        transition={spring}
      >
        <Plate id={id} eager />
      </motion.div>
      <div className="viewerFoot">
        <button
          className="round"
          onClick={() => move(-1)}
          aria-label="Previous portrait"
        >
          <ArrowLeft />
        </button>
        <div aria-live="polite">
          <h3>{folio[id].title}</h3>
          <p>
            {id === 13
              ? "Styling reference only. Packaging shown is not supplied."
              : folio[id].alt}
          </p>
        </div>
        <button
          className="round"
          onClick={() => move(1)}
          aria-label="Next portrait"
        >
          <ArrowRight />
        </button>
      </div>
    </dialog>
  );
}
export function Folio({ path = "/" }: { path?: string }) {
  const root = useRef<HTMLElement>(null),
    [index, set] = useState(0),
    [view, open] = useState<number | null>(null);
  const grouped = path === "/" || path === "/type/rings",
    list = path === "/" ? chapters.slice(0, 5) : chapters;
  const chapter = list[index],
    ids = grouped ? chapter.ids : routes[path];
  useLayoutEffect(() => {
    if (!root.current) return;
    return onApproach(root.current, () => {
      const mm = gsap.matchMedia();
      mm.add({ rich: largeMotion, animate: motionOK }, (ctx) => {
        const rich = ctx.conditions?.rich;
        const buttons = root.current!.querySelectorAll("figure button");
        gsap.from(buttons, {
          clipPath: "inset(8% 8% 14% 8%)",
          opacity: 0.45,
          stagger: choreography.stagger,
          duration: rich ? tempo.photo : tempo.layout,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root.current,
            start: "top 85%",
            once: true,
          },
        });
        if (rich)
          buttons.forEach((btn, i) => {
            gsap.fromTo(
              btn,
              { rotationY: i % 2 ? 7 : -6, yPercent: i === 1 ? 9 : 3 },
              {
                rotationY: 0,
                yPercent: i === 1 ? -7 : -2,
                ease: "none",
                scrollTrigger: {
                  trigger: root.current,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 0.45,
                },
              },
            );
          });
      });
      return () => mm.revert();
    });
  }, [index, path]);
  if (!ids) return null;
  const turn = (d: number) => set((index + d + list.length) % list.length);
  return (
    <section
      className={"folio" + (grouped ? "" : " singleStudy")}
      ref={root}
      aria-label="Ring photography"
    >
      <div className="folioHeading">
        <div>
          <span className="micro">
            {grouped ? "Living Editorial" : "Ring portraits"}
          </span>
          <h2>
            {grouped ? (
              chapter.name
            ) : (
              <>
                The finer <em>details</em>
              </>
            )}
          </h2>
        </div>
        {grouped && (
          <div className="flex items-center gap-3">
            <button
              className="round"
              aria-label="Previous chapter"
              onClick={() => turn(-1)}
            >
              <ArrowLeft />
            </button>
            <span className="micro">
              0{index + 1} / 0{list.length}
            </span>
            <button
              className="round"
              aria-label="Next chapter"
              onClick={() => turn(1)}
            >
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
      <motion.div
        className="portraitGrid"
        key={index}
        onPanEnd={(_, info) => {
          if (
            grouped &&
            Math.abs(info.offset.x) > 60 &&
            Math.abs(info.offset.x) > Math.abs(info.offset.y) * 1.4
          )
            turn(-Math.sign(info.offset.x));
        }}
      >
        {ids.map((id) => (
          <figure key={id}>
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.focus({ preventScroll: true });
                open(id);
              }}
            >
              <Plate id={id} />
              <Expand size={18} />
            </button>
            <figcaption>{folio[id].title}</figcaption>
          </figure>
        ))}
      </motion.div>
      <div className="folioFooter">
        <p className="note">
          {ids.includes(13)
            ? "Design and styling references only. Packaging shown is not supplied."
            : "Ring portraits for inspiration. These designs are outside the shop catalogue."}
        </p>
        <Link className="line" href={grouped ? chapter.path : "/type/rings"}>
          {grouped ? "Explore " + chapter.path.slice(1) : "Explore rings"}
        </Link>
      </div>
      {view !== null && (
        <Viewer
          id={view}
          ids={grouped ? list.flatMap((c) => c.ids) : ids}
          close={() => open(null)}
          change={open}
        />
      )}
    </section>
  );
}
