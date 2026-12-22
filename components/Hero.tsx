"use client";
import Link from "next/link";
import { useLayoutEffect, useState, useRef } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Pause, Play } from "lucide-react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { largeMotion, choreography } from "@/lib/motion";
import { SplitText } from "gsap/SplitText";
import { products, picture, productUrl } from "@/lib/catalogue";
gsap.registerPlugin(SplitText, ScrollTrigger);
export function Hero() {
  const root = useRef<HTMLElement>(null);
  const [slide, setSlide] = useState(0),
    [paused, pause] = useState(false);
  const piece = products[slide];
  const start = useRef(0);
  const change = (n: number) => setSlide((s) => (s + n + 3) % 3);
  useLayoutEffect(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(
      largeMotion,
      () => {
        const intro = el.querySelector<HTMLElement>(".intro")!;
        let fresh = false;
        try {
          fresh = !sessionStorage.getItem("bz-intro") && !scrollY;
          sessionStorage.setItem("bz-intro", "1");
        } catch {}
        const split = SplitText.create(el.querySelectorAll(".headline"), {
          type: "words",
          mask: "words",
          aria: "none",
        });
        const reveal = gsap.timeline();
        if (fresh)
          reveal
            .set(intro, { visibility: "visible" })
            .from(".intro svg rect", {
              attr: { width: 0 },
              duration: 0.48,
              ease: "power2.out",
            })
            .fromTo(
              ".intro svg",
              { filter: "brightness(1)" },
              {
                filter: "brightness(1.55)",
                yoyo: true,
                repeat: 1,
                duration: 0.21,
              },
              0.2,
            )
            .from(".intro img", { opacity: 0, y: 6, duration: 0.34 }, 0.25)
            .to(
              intro,
              {
                clipPath: "inset(0 0 100% 0)",
                duration: 0.58,
                ease: "power3.inOut",
              },
              0.68,
            )
            .set(intro, { visibility: "hidden" });
        const t = fresh ? 0.83 : 0;
        reveal
          .from(
            split.words,
            {
              yPercent: 112,
              stagger: 0.075,
              duration: 0.85,
              ease: "power3.out",
            },
            t,
          )
          .from(
            ".heroCopy > :not(h1)",
            { opacity: 0, stagger: 0.08, duration: 0.6 },
            t,
          )
          .from(
            ".floatStage",
            { scale: 0.84, rotation: 8, duration: 1.6, ease: "power3.out" },
            t,
          );
        gsap.to(".heroCopy", {
          yPercent: -12,
          opacity: 0.45,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom 30%",
            scrub: true,
          },
        });
        gsap.to(".floatStage", {
          yPercent: choreography.parallax,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        const skip = () => reveal.progress(1);
        intro.onclick = skip;
        const key = (e: KeyboardEvent) => {
          if (e.key === "Escape" || e.key === "Tab") skip();
        };
        window.addEventListener("keydown", key);
        gsap.to(".silk", {
          scale: 1.1,
          ease: "none",
          yPercent: 6,
          scrollTrigger: {
            trigger: el,
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
        return () => {
          window.removeEventListener("keydown", key);
          intro.onclick = null;
          split.revert();
        };
      },
      el,
    );
    return () => mm.revert();
  }, []);
  useLayoutEffect(() => {
    if (paused) return;
    const mm = gsap.matchMedia();
    mm.add(
      largeMotion,
      () => {
        const el = root.current!,
          btn = el.querySelector(".btn")!;
        const x = gsap.quickTo(".floatStage", "x", { duration: 1 }),
          y = gsap.quickTo(".floatStage", "y", { duration: 1 });
        const bx = gsap.quickTo(btn, "x", { duration: 0.4 }),
          by = gsap.quickTo(btn, "y", { duration: 0.4 });
        const move = (e: PointerEvent) => {
          x((e.clientX / innerWidth - 0.5) * 24);
          y((e.clientY / innerHeight - 0.5) * 22);
          const r = btn.getBoundingClientRect(),
            dx = e.clientX - r.left - r.width / 2,
            dy = e.clientY - r.top - r.height / 2;
          const near = Math.abs(dx) < r.width * 0.66 && Math.abs(dy) < 60;
          bx(near ? dx * 0.06 : 0);
          by(near ? dy * 0.1 : 0);
        };
        el.addEventListener("pointermove", move);
        return () => el.removeEventListener("pointermove", move);
      },
      root,
    );
    return () => mm.revert();
  }, [paused]);
  useLayoutEffect(() => {
    const el = root.current!;
    const watch = new IntersectionObserver(([entry]) =>
      el.classList.toggle("outOfFrame", !entry.isIntersecting),
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return (
    <section
      className={"hero" + (paused ? " paused" : "")}
      ref={root}
      aria-label="Featured jewellery"
    >
      <div className="intro" aria-hidden="true">
        <svg viewBox="0 0 204 204">
          <defs>
            <mask id="sweep">
              <rect width="204" height="204" fill="white" />
            </mask>
          </defs>
          <image
            width="204"
            height="204"
            href="/images/monogram.png"
            mask="url(#sweep)"
          />
        </svg>
        <img src="/images/wordmark.png" width={580} height={104} alt="" />
        <span>Skip intro</span>
      </div>
      <picture>
        <source media="(max-width:700px)" srcSet="/images/silk-sm.webp" />
        <img
          className="silk"
          width={1672}
          height={941}
          src="/images/silk.webp"
          alt=""
          fetchPriority="high"
        />
      </picture>
      <div className="heroCopy">
        <div className="kicker micro">
          <span className="star" />
          Crafted for Forever
        </div>
        <h1 aria-label="Beauty Beyond Time.">
          <span className="headline">Beauty</span>{" "}
          <span className="headline">
            Beyond <em>Time.</em>
          </span>
        </h1>
        <p>
          Italian-inspired artistry.
          <br />
          Jewellery made to be remembered.
        </p>
        <div className="actions">
          <Link className="btn" href="/jewellery">
            Explore the Collection <ArrowRight />
          </Link>
          <Link className="line" href="/our-world">
            Discover Our World
          </Link>
        </div>
      </div>
      <div
        className="floatStage"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          const dx = start.current - e.changedTouches[0].clientX;
          if (Math.abs(dx) > 55) change(Math.sign(dx));
        }}
      >
        <Link
          href={productUrl(piece)}
          key={piece.id}
          className={slide===0?"floating":"floating changed"}
          prefetch={false}
        >
          <span
            className="metalSweep"
            style={{ maskImage: "url(" + picture(piece.id || "0-sm") + ")" }}
          />
          <img
            width={1254}
            height={1254}
            fetchPriority="high"
            src={picture(piece.id)}
            srcSet={
              slide === 0
                ? "/thumbs/0-480.webp 480w, /images/0-sm.webp 600w, /images/0.webp 1254w"
                : undefined
            }
            sizes="(max-width:700px) 56vw, 37vw"
            alt={piece.name}
          />
        </Link>
      </div>
      <div className="heroFoot">
        <div className="slideNav">
          <button
            className="round"
            aria-label="Previous piece"
            onClick={() => change(-1)}
          >
            <ArrowLeft />
          </button>
          <button
            className="round"
            aria-label="Next piece"
            onClick={() => change(1)}
          >
            <ArrowRight />
          </button>
          <span>0{slide + 1}</span>
          <div className="track">
            <i style={{ left: (slide * 100) / 3 + "%" }} />
          </div>
          03
        </div>
        <a className="scroll micro" href="#discover">
          Scroll to explore
        </a>
        <div className="heroRight">
          <Link href={productUrl(piece)} aria-live="polite">
            {piece.name} <ArrowUpRight size={16} />
          </Link>
          <button
            className="round playback"
            aria-label={paused ? "Play motion" : "Pause motion"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
        </div>
      </div>
    </section>
  );
}
