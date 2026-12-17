"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { Socials } from "./Brand";
import { href, t, type LocaleProps } from "./data";
import styles from "./Home.module.css";

const slides = [
  { image: "david-capa", page: "about", focus: "50% 1%" },
  { image: "setup", page: "setup", focus: "50% 50%" },
  { image: "david-trilha", page: "about", focus: "50% 2%" },
] as const;

function usePhotoSwipe(change: (step: number) => void) {
  const photos = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const element = photos.current;
    if (!element) return;

    let start: Touch | null = null;
    const begin = (event: TouchEvent) => {
      start = event.touches.length === 1 ? event.touches[0] : null;
    };
    const reset = () => {
      start = null;
    };
    const distance = (touch: Touch) => {
      if (!start) return 0;
      const dx = touch.clientX - start.clientX;
      const dy = touch.clientY - start.clientY;
      return Math.abs(dx) > Math.abs(dy) ? dx : 0;
    };
    const move = (event: TouchEvent) => {
      // Only claim horizontal swipes so a fling won't swallow the next tap.
      if (event.cancelable && Math.abs(distance(event.touches[0])) > 8) event.preventDefault();
    };
    const finish = (event: TouchEvent) => {
      const dx = distance(event.changedTouches[0]);
      reset();
      if (Math.abs(dx) > 55) change(dx < 0 ? 1 : -1);
    };
    const controller = new AbortController();
    const { signal } = controller;
    element.addEventListener("touchstart", begin, { passive: true, signal });
    element.addEventListener("touchmove", move, { passive: false, signal });
    element.addEventListener("touchcancel", reset, { signal });
    element.addEventListener("touchend", finish, { signal });
    return () => controller.abort();
  }, [change]);
  return photos;
}

export function CoverGallery({ lang }: LocaleProps) {
  const tr = t(lang);
  const [index, setIndex] = useState(0);
  const current = slides[index];
  const change = useCallback(
    (step: number) => setIndex((i) => (i + step + slides.length) % slides.length),
    [],
  );
  const photos = usePhotoSwipe(change);
  const isSetup = current.page === "setup";
  const ActionIcon = isSetup ? ArrowUpRight : ArrowDown;
  return (
    <div role="group" aria-label={tr("Galeria de capa", "Cover photos")}>
      <div className={styles.photos} ref={photos}>
        <a href={href(lang, current.page)}>
          <img
            key={current.image}
            src={"/images/" + current.image + ".webp"}
            alt={isSetup ? tr("Conheça meu setup", "Explore my setup") : tr("Sobre David", "About David")}
            style={{ objectPosition: current.focus }}
            fetchPriority="high"
          />
        </a>
      </div>
      <div className={styles.caption}>
        <div className="home-networks">
          <Socials lang={lang} />
        </div>
        <a className={styles.explore} href={isSetup ? href(lang, "setup") : "#profile"}>
          {isSetup ? tr("Ver Nitro", "View Nitro") : tr("Ver bio", "View bio")}{" "}
          <ActionIcon size={20} strokeWidth={1.3} />
        </a>
        <div className={styles.pager}>
          <button type="button" onClick={() => change(-1)} aria-label={tr("Foto anterior", "Previous photo")}>
            <ArrowLeft />
          </button>
          <span aria-live="polite" aria-atomic="true">
            0{index + 1} <span>/</span> 0{slides.length}
          </span>
          <button type="button" onClick={() => change(1)} aria-label={tr("Próxima foto", "Next photo")}>
            <ArrowRight />
          </button>
        </div>
      </div>
    </div>
  );
}
