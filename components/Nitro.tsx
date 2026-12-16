"use client";

import { ArrowDown, ArrowUp, ChevronsDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { t, type LocaleProps } from "./data";
import { deskPose, menuCompression } from "./deskTour";
import { reducedMotion } from "./Atmosphere";
import { mountNitroFrames } from "./nitroFrames";

export function Nitro({ lang, standalone = false }: LocaleProps & { standalone?: boolean }) {
  const tr = t(lang);
  const title = tr("Meu setup", "My setup");
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = section.current!;
    const motion = reducedMotion();
    const host = viewport.current!;
    const panel = host.parentElement!;
    const header = standalone ? null : document.querySelector<HTMLElement>(".home-nav");
    if (
      !standalone &&
      !location.hash &&
      (performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined)?.type ===
        "reload"
    ) {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    let scene:
      ReturnType<typeof import("./nitroMotion").mountNitro> | ReturnType<typeof mountNitroFrames> | undefined;
    let visible = false,
      disposed = false,
      loading = false,
      directScroll = false,
      usingFrames = false,
      failed = false;
    let raf = 0,
      last = 0,
      velocity = 0,
      wheelUntil = 0,
      progress = -1;
    let x = 0,
      y = 0,
      goalX = 0,
      goalY = 0;

    function request() {
      if (!disposed && !raf && visible && scene && !failed) raf = requestAnimationFrame(draw);
    }
    function wheel(event: WheelEvent) {
      if (!event.ctrlKey && (event.deltaMode !== 0 || Math.abs(event.deltaY) >= 48))
        wheelUntil = performance.now() + 300;
    }
    function draw(now: number) {
      raf = 0;
      if (!visible || !scene || failed) return;
      const rect = track.getBoundingClientRect();
      const distance = Math.max(1, rect.height - panel.offsetHeight);
      const fraction = Math.max(0, Math.min(1, -rect.top / distance));
      // An odd document height places the halfway point between two pixels.
      const target = !standalone && Math.abs(2 * rect.top + distance) <= 1 ? 0.5 : fraction;
      const elapsed = Math.min(now - last, 160);
      const damp = directScroll ? 1 : 1 - Math.exp(-elapsed / 64);
      last = now;
      if (standalone) {
        progress =
          progress < 0 || Math.abs(target - progress) < 0.0004
            ? target
            : progress + (target - progress) * damp;
      } else if (
        progress < 0 ||
        Math.abs(target - progress) < 0.000015 ||
        (directScroll && now >= wheelUntil)
      ) {
        progress = target;
        velocity = 0;
      } else {
        // Critically damp discrete wheel steps without taking over native scrolling.
        // A direction change cancels leftover velocity, including at the turnaround.
        const dt = elapsed > 90 && velocity === 0 ? 16 : Math.min(elapsed, 80);
        const offset = progress - target;
        const rate = 1 / (directScroll ? 32 : 48);
        const decay = Math.exp(-rate * dt);
        if (offset * velocity > 0) velocity = 0;
        const slope = velocity + rate * offset;
        const remaining = (offset + slope * dt) * decay;
        progress = remaining * offset > 0 ? target + remaining : target;
        velocity = progress === target ? 0 : (velocity - rate * slope * dt) * decay;
      }
      x += (goalX - x) * damp;
      y += (goalY - y) * damp;
      const pose = standalone ? progress : deskPose(progress);
      try {
        const rendered = scene.render(pose, x, y);
        if (rendered !== false) {
          track.classList.add("nitro-live");
          header?.style.setProperty("--desk-focus", menuCompression(pose).toFixed(4));
        }
      } catch {
        if (usingFrames) fallback();
        else switchToFrames();
        return;
      }
      track.style.setProperty("--travel", pose.toFixed(5));
      if (standalone) track.classList.toggle("nitro-end", pose > 0.94);
      if (target !== progress || Math.abs(x - goalX) + Math.abs(y - goalY) > 0.002) request();
    }
    function fallback() {
      if (disposed) return;
      failed = true;
      track.classList.remove("nitro-live", "nitro-active", "nitro-end");
      header?.style.removeProperty("--desk-focus");
      track.style.removeProperty("--travel");
      track.classList.add("nitro-static");
      scene?.dispose();
      scene = undefined;
    }
    function switchToFrames() {
      if (disposed || failed || usingFrames) return;
      usingFrames = true;
      scene?.dispose();
      track.classList.remove("nitro-live");
      try {
        scene = mountNitroFrames(host, request, fallback, standalone ? "nitro" : "desk");
        request();
      } catch {
        fallback();
      }
    }
    function update() {
      if (disposed || failed) return;
      // Reduced motion keeps direct positioning and suppresses pointer parallax.
      directScroll = motion.matches;
      if (directScroll) goalX = goalY = 0;
      track.classList.add("nitro-active");
      if (!visible) return;
      if (scene) return request();
      if (loading) return;
      if (!window.WebGL2RenderingContext) return switchToFrames();
      loading = true;
      Promise.all([
        import("./nitroMotion"),
        standalone ? undefined : import("./workstation").then(({ loadWorkstation }) => loadWorkstation()),
      ])
        .then(([{ mountNitro }, desk]) => {
          if (disposed) return;
          scene = mountNitro(host, desk);
          host.querySelector("canvas")?.addEventListener("webglcontextlost", switchToFrames, { once: true });
          request();
        })
        .catch(switchToFrames);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible) progress = -1;
        update();
      },
      { rootMargin: "450px 0px" },
    );
    const resize = new ResizeObserver(request);
    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !visible || usingFrames || directScroll) return;
      goalX = (2 * event.clientX) / window.innerWidth - 1;
      goalY = (2 * event.clientY) / window.innerHeight - 1;
      request();
    };
    const reset = () => {
      goalX = goalY = 0;
      request();
    };
    update();
    observer.observe(track);
    resize.observe(host);
    panel.addEventListener("pointermove", move);
    panel.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", request, { passive: true });
    if (!standalone) window.addEventListener("wheel", wheel, { passive: true });
    motion.addEventListener("change", update);
    return () => {
      disposed = true;
      observer.disconnect();
      resize.disconnect();
      panel.removeEventListener("pointermove", move);
      panel.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", request);
      window.removeEventListener("wheel", wheel);
      header?.style.removeProperty("--desk-focus");
      motion.removeEventListener("change", update);
      cancelAnimationFrame(raf);
      scene?.dispose();
    };
  }, [standalone]);

  const advance = () => {
    const track = section.current!;
    const rect = track.getBoundingClientRect();
    const length = rect.height - track.firstElementChild!.clientHeight;
    const position = -rect.top / length;
    const next = position < 0.23 ? 0.27 : position > 0.94 ? 0 : position < 0.55 ? 0.6 : 1;
    window.scrollBy({
      top: rect.top + length * next,
      behavior: reducedMotion().matches ? "instant" : "smooth",
    });
  };
  return (
    <section
      className={"nitro" + (standalone ? " nitro-page" : " workstation")}
      ref={section}
      id="nitro"
      aria-labelledby="setup-title"
    >
      <div className="nitro-pin">
        <div
          className="nitro-space"
          ref={viewport}
          role="img"
          aria-label={
            standalone
              ? tr("Acer Nitro V 16 AI em vista explodida 3D", "Acer Nitro V 16 AI in an exploded 3D view")
              : tr(
                  "Minha mesa em 3D com a capa do meu canal do YouTube no monitor curvo, o Nitro, o PS5 e os acessórios de gravação",
                  "My 3D desk with my YouTube channel banner on the curved monitor, Nitro, PS5 and recording gear",
                )
          }
        >
          <picture>
            {!standalone && <source media="(orientation:portrait)" srcSet="/images/desk-phone.webp" />}
            <img
              className="nitro-poster"
              src={standalone ? "/images/nitro.webp" : "/images/desk.webp"}
              alt=""
              fetchPriority="high"
            />
          </picture>
        </div>
        {standalone ? (
          <div className="nitro-heading frame">
            <h1 id="setup-title">
              {title}
              <b>.</b>
            </h1>
          </div>
        ) : (
          <h1 className="sr-only" id="setup-title">
            David William.
          </h1>
        )}
        {standalone && (
          <div className="nitro-tools frame">
            <button type="button" className="nitro-scroll" onClick={advance}>
              <span>
                <ChevronsDown size={18} />
                {tr("Role para desmontar", "Scroll to take apart")}
              </span>
              <span>
                <ArrowUp size={17} />
                {tr("Remontar", "Reassemble")}
              </span>
            </button>
            <a className="text-link" href="#mesa">
              {tr("Ver minha mesa", "See my desk")}
              <ArrowDown size={16} />
            </a>
          </div>
        )}
      </div>
    </section>
  );
}
