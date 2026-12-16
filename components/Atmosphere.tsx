"use client";

import { useEffect, useRef } from "react";

export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)");
}

// Project a small field of stars from world space, keeping the portrait clear.
export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const motion = reducedMotion();
    const canvas = ref.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    let width = 0,
      height = 0,
      x = 0,
      y = 0,
      dx = 0,
      dy = 0,
      frame = 0,
      last = 0;
    let visible = false,
      stopped = motion.matches;
    const points = Array.from({ length: 265 }, () => ({
      u: Math.random() - 0.5,
      v: Math.random() - 0.5,
      z: 0.28 + Math.random() * 0.88,
      r: 0.18 + Math.random() ** 3 * 0.66,
      phase: Math.random() * 6.28,
    }));
    function paint(time: number) {
      if (!context) return;
      frame = 0;
      if (!stopped && visible) frame = requestAnimationFrame(paint);
      if (time && time - last < 33) return;
      const dt = Math.max(0, Math.min(60, time - last));
      last = time;
      x += (dx - x) * 0.05;
      y += (dy - y) * 0.05;
      context.clearRect(0, 0, width, height);
      const mobile = width < 760;
      const scroll = window.scrollY / height;
      for (const p of points) {
        if (!stopped) p.z -= dt * 0.000012;
        if (p.z < 0.28) p.z = 1.16;
        const sx = width * (0.5 + p.u / p.z) + x / p.z;
        const sy = height * (0.5 + p.v / p.z) + (y + (stopped ? 0 : scroll * 68)) / p.z;
        if (sx < 0 || sy < 0 || sx > width || sy > height) continue;
        const dist = Math.hypot(
          (sx / width - (mobile ? 0.5 : 0.704)) * (mobile ? 1 : 1.75),
          sy / height - (mobile ? 0.38 : 0.5),
        );
        if (dist < (mobile ? 0.38 : 0.29)) continue;
        const opacity = (0.58 + 0.29 * Math.sin(time * 0.00085 + p.phase)) * Math.min(1, (1.16 - p.z) * 4);
        context.globalAlpha = opacity;
        context.fillStyle = p.r > 0.66 ? "#ffffff" : "#cccccc";
        context.beginPath();
        context.arc(sx, sy, Math.min(p.r / p.z, 1.34), 0, Math.PI * 2);
        context.fill();
      }
    }
    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const scale = Math.min(devicePixelRatio, 1.75);
      canvas.width = width * scale;
      canvas.height = height * scale;
      context!.setTransform(scale, 0, 0, scale, 0, 0);
      if (!frame) paint(0);
    }
    function update() {
      stopped = motion.matches;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      if (visible) paint(0);
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(canvas);
    const move = (e: PointerEvent) => {
      dx = (0.5 - e.clientX / width) * 15;
      dy = (0.5 - e.clientY / height) * 12;
    };
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", move, { passive: true });
    motion.addEventListener("change", update);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", move);
      motion.removeEventListener("change", update);
    };
  }, []);
  return <canvas className="stars" ref={ref} aria-hidden="true" />;
}

export function Emblem() {
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const motion = reducedMotion();
    const node = holder.current!;
    let active = false,
      loading = false,
      disposed = false;
    let model: ReturnType<typeof import("./model").mount> | undefined;
    function update() {
      if (model) return model.setActive(active && !motion.matches);
      if (loading || !active || motion.matches || !window.WebGL2RenderingContext) return;
      loading = true;
      import("./model")
        .then(({ mount }) => {
          if (disposed) return;
          model = mount(node);
          update();
        })
        .catch(() => {
          /* The static monogram remains visible without WebGL. */
        });
    }
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    motion.addEventListener("change", update);
    return () => {
      disposed = true;
      observer.disconnect();
      motion.removeEventListener("change", update);
      model?.dispose();
    };
  }, []);
  return (
    <div ref={holder} className="emblem" aria-hidden="true">
      <img src="/dw.svg" alt="" width="210" height="80" />
    </div>
  );
}
