"use client";

import { ArrowDown, ArrowUp, ChevronsDown } from "lucide-react";
import { useEffect, useRef } from "react";
import { t, type LocaleProps } from "./data";
import { mountNitroFrames } from "./nitroFrames";

const motionPreference = () => window.matchMedia("(prefers-reduced-motion: reduce)");

export function Nitro({ lang }: LocaleProps) {
  const tr = t(lang);
  const title = tr("Meu setup", "My setup");
  const section = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = section.current!;
    const motion = motionPreference();
    const host = viewport.current!;
    const panel = host.parentElement!;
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
      progress = -1;
    let x = 0,
      y = 0,
      goalX = 0,
      goalY = 0;

    function request() {
      if (!disposed && !raf && visible && scene && !failed) raf = requestAnimationFrame(draw);
    }
    function draw(now: number) {
      raf = 0;
      if (!visible || !scene || failed) return;
      const rect = track.getBoundingClientRect();
      const distance = Math.max(1, rect.height - panel.offsetHeight);
      const target = Math.max(0, Math.min(1, -rect.top / distance));
      const elapsed = Math.min(now - last, 160);
      const damp = directScroll ? 1 : 1 - Math.exp(-elapsed / 64);
      last = now;
      progress =
        progress < 0 || Math.abs(target - progress) < 0.0004 ? target : progress + (target - progress) * damp;
      x += (goalX - x) * damp;
      y += (goalY - y) * damp;
      try {
        if (scene.render(progress, x, y) !== false) track.classList.add("nitro-live");
      } catch {
        if (usingFrames) fallback();
        else switchToFrames();
        return;
      }
      track.style.setProperty("--travel", progress.toFixed(5));
      track.classList.toggle("nitro-end", progress > 0.94);
      if (target !== progress || Math.abs(x - goalX) + Math.abs(y - goalY) > 0.002) request();
    }
    function fallback() {
      if (disposed) return;
      failed = true;
      track.classList.remove("nitro-live", "nitro-active", "nitro-end");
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
        scene = mountNitroFrames(host, request, fallback);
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
      import("./nitroMotion")
        .then(({ mountNitro }) => {
          if (disposed) return;
          scene = mountNitro(host);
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
    motion.addEventListener("change", update);
    return () => {
      disposed = true;
      observer.disconnect();
      resize.disconnect();
      panel.removeEventListener("pointermove", move);
      panel.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", request);
      motion.removeEventListener("change", update);
      cancelAnimationFrame(raf);
      scene?.dispose();
    };
  }, []);

  const advance = () => {
    const track = section.current!;
    const rect = track.getBoundingClientRect();
    const length = rect.height - track.firstElementChild!.clientHeight;
    const position = -rect.top / length;
    const next = position < 0.23 ? 0.27 : position > 0.94 ? 0 : position < 0.55 ? 0.6 : 1;
    window.scrollBy({
      top: rect.top + length * next,
      behavior: motionPreference().matches ? "instant" : "smooth",
    });
  };
  return (
    <section className="nitro nitro-page" ref={section} id="nitro" aria-labelledby="setup-title">
      <div className="nitro-pin">
        <div
          className="nitro-space"
          ref={viewport}
          role="img"
          aria-label={tr(
            "Acer Nitro V 16 AI em vista explodida 3D",
            "Acer Nitro V 16 AI in an exploded 3D view",
          )}
        >
          <img className="nitro-poster" src="/images/nitro.webp" alt="" fetchPriority="high" />
        </div>
        <div className="nitro-heading frame">
          <h1 id="setup-title">
            {title}
            <b>.</b>
          </h1>
        </div>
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
      </div>
    </section>
  );
}
