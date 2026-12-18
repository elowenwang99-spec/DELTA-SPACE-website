import { useEffect, useRef } from "react";
import { storyType } from "./story-type";
import { createArc } from "./arc-motion";

const institutions = {
  capital: "国科长三角资本管理有限公司",
  lab: "浙江大学启真交叉学科创新创业实验室",
  dx: "Delta X 迭代未来",
};
export function Institution({ kind }: { kind: keyof typeof institutions }) {
  return (
    <span
      role="img"
      aria-label={institutions[kind]}
      className={"org-logo org-" + kind}
    />
  );
}

export function Titles({
  id,
  tour,
}: {
  id: keyof typeof storyType;
  tour: () => void;
}) {
  const center = id === "founders" || id === "unfinished";
  return (
    <div className="film-plate">
      <svg viewBox="0 0 1672 941" className="film-lettering">
        {storyType[id].map(([x, y, size, color, text], i) =>
          text.includes("↗") ? null : (
            <text
              key={i}
              x={x}
              y={y}
              fontSize={size}
              fill={color}
              textAnchor={center ? "middle" : "start"}
              letterSpacing={text === "DELTA SPACE" ? 9 : 0}
            >
              {text}
            </text>
          ),
        )}
      </svg>
      {id === "space" && (
        <button className="film-tour" onClick={tour}>
          <span>空间导览　↗</span>
        </button>
      )}
      {id === "potential" && (
        <a className="film-more" href="#events">
          参与活动　↗
        </a>
      )}
      {id === "founders" && (
        <>
          <Institution kind="capital" />
          <Institution kind="lab" />
          <Institution kind="dx" />
        </>
      )}
      {id === "unfinished" && (
        <div className="film-last">
          <a href="#events">参与活动　↗</a>
          <a href="#contact">联系我们　↗</a>
        </div>
      )}
    </div>
  );
}

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const ease = (x: number) => x * x * (3 - 2 * x);
export function StoryMotion() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const seam = document.querySelector<SVGSVGElement>(".film-seam")!;
    const canvas = ref.current!,
      c = canvas.getContext("2d")!;
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".ds-screen"),
    );
    const stages = sections.map((s) =>
      s.querySelector<HTMLElement>(".ds-stage")!,
    );
    const delta = document.getElementById("delta")!,
      potential = document.getElementById("potential")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const wide = matchMedia(
      "(min-width: 821px) and (min-aspect-ratio: 6/5) and (min-height: 600px)",
    );
    let draw: ReturnType<typeof createArc> | undefined;
    let frame = 0,
      last = 0,
      start = 0,
      progress = 0,
      target = 0,
      moving = false,
      visible = false;
    function animate(now: number) {
      frame = 0;
      if (!visible) return;
      if (!start) start = now;
      const dt = Math.min(80, now - last);
      if (!reduced.matches && dt < 32) {
        frame = requestAnimationFrame(animate);
        return;
      }
      last = now;
      draw ??= createArc(c);
      const desktop = wide.matches;
      const elapsed = (now - start) / 760;
      progress =
        reduced.matches || !desktop
          ? target
          : progress +
            Math.sign(target - progress) *
              Math.min(Math.abs(target - progress), dt / 1550);
      const q = ease(progress);
      const time = reduced.matches
        ? 17
        : progress > 0
          ? Math.max(17, 12.22 + elapsed)
          : 12.22 + elapsed;
      if (!desktop) {
        const scene = q > 0.5 ? potential : delta;
        const r = scene.querySelector(".mobile-art")!.getBoundingClientRect();
        canvas.style.top = r.top + "px";
        canvas.style.height = r.height + "px";
        canvas.style.width = r.width + "px";
        canvas.style.left = r.left + "px";
        if (canvas.width !== 900) {
          canvas.width = 900;
          canvas.height = 560;
        }
        c.resetTransform();
        c.clearRect(0, 0, 900, 560);
        const scale = q > 0.5 ? 1 : 1.05;
        c.setTransform(
          scale,
          0,
          0,
          scale,
          450 - (q > 0.5 ? 505 : 1090) * scale,
          280 - 475 * scale,
        );
      } else {
        if (canvas.width !== 1672) {
          canvas.width = 1672;
          canvas.height = 941;
        }
        c.setTransform(1, 0, 0, 1, 0, 0);
      }
      draw(time, q);
      if (!reduced.matches) frame = requestAnimationFrame(animate);
    }
    function update() {
      const h = window.innerHeight;
      const desktop = wide.matches;
      const pinned = desktop && !reduced.matches;
      const positions = sections.map((s) => s.getBoundingClientRect());
      seam.style.display = "none";
      const heights = stages.map((s) => s.offsetHeight);
      for (const [i, stage] of stages.entries()) {
        const r = positions[i];
        const fit = pinned && heights[i] <= h + 2;
        const offset = fit ? -r.top : 0;
        const ratio = clamp(Math.abs(offset) / h);
        const opacity = fit ? 1 - ease(clamp(ratio * 1.44)) : 1;
        stage.style.transform = fit ? "translate3d(0," + offset + "px,0)" : "";
        stage.style.opacity = String(opacity);
        stage.inert = ratio > 0.025;
        stage.style.pointerEvents = ratio > 0.06 ? "none" : "";
        stage.style.visibility = ratio >= 1 ? "hidden" : "";
        stage.style.clipPath = "";
        stage.style.zIndex = "";
        if (
          fit &&
          r.top <= 0 &&
          r.top > -h &&
          (i === 0 || sections[i].id === "unfinished") &&
          heights[i + 1] <= h + 2
        ) {
          // The film sweeps horizontally into the space, vertically into Events.
          const v = ease(clamp(-r.top / h)),
            horizontal = i === 0;
          const t = 0.85 + v * 1.85;
          const points = [];
          for (let k = 0; k <= 160; k++) {
            const u = k / 160,
              x = u * 1672;
            const y =
              (1100 -
                v * 1450 +
                102 * Math.sin(x * 0.0039 + t * 2.6) +
                60 * Math.sin(x * 0.0019 - t * 3)) /
              941;
            points.push(horizontal ? [1 - y, u] : [u, y]);
          }
          const polygon = points
            .map(([x, y]) => x * 100 + "% " + y * 100 + "%")
            .join(",");
          stage.style.clipPath = horizontal
            ? "polygon(100% 0," + polygon + ",100% 100%)"
            : "polygon(0 0," + polygon + ",100% 0)";
          stage.style.opacity = "1";
          stage.style.zIndex = "1";
          seam
            .querySelector("polyline")!
            .setAttribute(
              "points",
              points.map(([x, y]) => x * 1672 + "," + y * 941).join(" "),
            );
          seam.style.display = "block";
          seam.style.opacity = String(Math.sin(v * Math.PI));
        }
        if (
          fit &&
          r.top > 0 &&
          r.top < h &&
          (i === 1 || sections[i].id === "events") &&
          heights[i - 1] <= h + 2
        )
          stage.style.opacity = "1";
      }
      const a = delta.getBoundingClientRect(),
        b = potential.getBoundingClientRect();
      const near = desktop
        ? Math.min(Math.abs(a.top), Math.abs(b.top)) / h
        : Math.min(
            Math.abs(a.top + a.height / 2 - h / 2),
            Math.abs(b.top + b.height / 2 - h / 2),
          ) / h;
      target = desktop
        ? clamp(-a.top / (b.top - a.top))
        : Number(b.top < h * 0.5);
      visible = near < 0.99;
      if (!visible) {
        start = 0;
        progress = target;
        moving = false;
        canvas.style.display = "none";
        return;
      }
      if (!moving) {
        progress = target;
        moving = true;
      }
      if (desktop) {
        canvas.style.cssText = "display:block";
        canvas.style.opacity = String(
          a.top > 0 || b.top < 0 ? 1 - ease(clamp(near)) : 1,
        );
      } else {
        canvas.style.display = "block";
        canvas.style.opacity = "1";
        canvas.style.margin = "0";
      }
      if (!frame) frame = requestAnimationFrame(animate);
    }
    // Skip intermediate chapter animations for non-adjacent navigation.
    function jump(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0 ||
        !(event.target instanceof Element)
      )
        return;
      const link = event.target.closest<HTMLAnchorElement>('.ds a[href^="#"]');
      if (!link) return;
      const scene = document.getElementById(link.hash.slice(1));
      if (
        !scene ||
        !scene.matches(".ds-screen") ||
        Math.abs(scene.getBoundingClientRect().top) < innerHeight * 1.1
      )
        return;
      event.preventDefault();
      history.pushState(null, "", link.hash);
      window.scrollTo({ top: scene.offsetTop, behavior: "instant" });
      update();
      if (!reduced.matches)
        scene
          .querySelector(".ds-stage")
          ?.animate([{ opacity: 0.25 }, { opacity: 1 }], {
            duration: 520,
            easing: "ease-out",
          });
    }
    // A trackpad fling may keep sending wheel events after a snap completes.
    let quietUntil = 0,
      movingUntil = 0,
      distance = 0,
      direction = 0;
    function step(e: WheelEvent) {
      if (
        !wide.matches ||
        reduced.matches ||
        e.ctrlKey ||
        e.defaultPrevented ||
        Math.abs(e.deltaY) <= Math.abs(e.deltaX) ||
        document.querySelector(".ds dialog[open]")
      )
        return;
      const index = sections.findIndex(
        (section) => Math.abs(section.getBoundingClientRect().top) < 2,
      );
      const now = performance.now();
      const sign = Math.sign(e.deltaY);
      if (now < movingUntil || (now < quietUntil && direction === sign)) {
        e.preventDefault();
        quietUntil = now + 160;
        return;
      }
      if (
        index < 0 ||
        !["home", "space"].includes(sections[index].dataset.chapter || "")
      )
        return;
      const next = sections[index + sign];
      if (!next || sections[index].offsetHeight > innerHeight + 2) return;
      e.preventDefault();
      if (direction !== sign) distance = 0;
      direction = sign;
      distance += Math.abs(e.deltaY) * (e.deltaMode ? 32 : 1);
      if (distance < 5) return;
      distance = 0;
      quietUntil = now + 160;
      movingUntil = now + 720;
      next.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.addEventListener("wheel", step, { passive: false });
    document.addEventListener("click", jump);
    const observer = new ResizeObserver(update);
    stages.forEach((stage) => observer.observe(stage));
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    reduced.addEventListener("change", update);
    update();
    return () => {
      window.removeEventListener("wheel", step);
      document.removeEventListener("click", jump);
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      reduced.removeEventListener("change", update);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <>
      <svg
        className="film-seam"
        aria-hidden="true"
        viewBox="0 0 1672 941"
        preserveAspectRatio="none"
      >
        <polyline fill="none" stroke="#fff5e3" strokeWidth="2.5" />
      </svg>
      <canvas
        className="film-canvas"
        ref={ref}
        width={1672}
        height={941}
        aria-hidden="true"
      />
    </>
  );
}
