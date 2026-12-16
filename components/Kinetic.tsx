"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  type MouseEvent,
  type KeyboardEvent,
} from "react";
import {
  ArrowLeft,
  ArrowRight,
  BrainCircuit,
  ChevronUp,
  CodeXml,
  Cpu,
  Gamepad2,
  Layers,
  Play,
} from "lucide-react";
import { clips, href, t, type LocaleProps, type Language } from "./data";
import { NetworkIcon } from "./Brand";
import { VideoGallery } from "./Widgets";

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

// Read all geometry before writing transforms. Nothing scrolls independently of the page.
export function Journey({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current!;
    const stage = root.querySelector<HTMLElement>(".stage")!;
    const layers = Array.from(root.querySelectorAll<HTMLElement>("[data-scene]"));
    const system = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0,
      paused = false,
      cursorX = 0,
      cursorY = 0,
      x = 0,
      y = 0;
    let currentCard: HTMLElement | null = null;
    const update = () => {
      raf = 0;
      if (paused) return;
      const viewport = window.innerHeight;
      const metrics = layers.map((layer) => layer.getBoundingClientRect());
      const top = stage.getBoundingClientRect();
      const progress = clamp(-top.top / Math.max(1, top.height));
      x += (cursorX - x) * 0.12;
      y += (cursorY - y) * 0.12;
      stage.style.setProperty("--progress", progress.toFixed(5));
      stage.style.setProperty("--ox", x.toFixed(4));
      stage.style.setProperty("--oy", y.toFixed(4));
      metrics.forEach((rect, i) => {
        const entry = clamp((rect.top - viewport * 0.52) / (viewport * 0.52));
        const distance = clamp(
          (rect.top + rect.height * 0.5 - viewport * 0.5) / (viewport * 0.5 + rect.height * 0.5),
          -1,
          1,
        );
        layers[i].style.setProperty("--enter", entry.toFixed(4));
        layers[i].style.setProperty("--distance", distance.toFixed(4));
      });
      if (Math.abs(x - cursorX) + Math.abs(y - cursorY) > 0.002) schedule();
    };
    const schedule = () => {
      if (!raf && !paused) raf = requestAnimationFrame(update);
    };
    const resetCard = () => {
      if (currentCard) {
        for (const name of ["--rx", "--ry", "--hot-x", "--hot-y"]) currentCard.style.removeProperty(name);
        currentCard = null;
      }
    };
    const reset = () => {
      cursorX = 0;
      cursorY = 0;
      resetCard();
      schedule();
    };
    const move = (e: PointerEvent) => {
      if (paused || e.pointerType !== "mouse") return;
      const target = e.target as Element;
      if (target.closest(".stage")) {
        cursorX = clamp((e.clientX / innerWidth) * 2 - 1, -1, 1);
        cursorY = clamp((e.clientY / innerHeight) * 2 - 1, -1, 1);
      } else {
        cursorX = 0;
        cursorY = 0;
      }
      const card = target.closest<HTMLElement>("[data-tilt]");
      if (card !== currentCard) resetCard();
      if (card) {
        const r = card.getBoundingClientRect();
        const u = clamp((e.clientX - r.left) / r.width),
          v = clamp((e.clientY - r.top) / r.height);
        currentCard = card;
        card.style.setProperty("--rx", ((0.5 - v) * 16).toFixed(2) + "deg");
        card.style.setProperty("--ry", ((u - 0.5) * 18).toFixed(2) + "deg");
        card.style.setProperty("--hot-x", u * 100 + "%");
        card.style.setProperty("--hot-y", v * 100 + "%");
      }
      schedule();
    };
    const sync = () => {
      paused = system.matches;
      root.classList.toggle("animated", !paused);
      if (paused) {
        reset();
        for (const prop of ["--progress", "--ox", "--oy"]) stage.style.removeProperty(prop);
        for (const layer of layers) {
          layer.style.removeProperty("--enter");
          layer.style.removeProperty("--distance");
        }
      } else schedule();
    };
    sync();
    const resize = new ResizeObserver(schedule);
    resize.observe(root);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    system.addEventListener("change", sync);
    root.addEventListener("pointermove", move, { passive: true });
    root.addEventListener("pointerleave", reset);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      system.removeEventListener("change", sync);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
    };
  }, []);
  return (
    <div ref={ref} className="journey">
      {children}
    </div>
  );
}

export function categories(lang: Language) {
  const tr = t(lang);
  return [
    {
      slug: "ai",
      name: tr("IA", "AI"),
      caption: tr("Inteligência artificial", "Artificial intelligence"),
      Icon: BrainCircuit,
    },
    { slug: "tech", name: "Tech", caption: tr("Tecnologia e reviews", "Tech and reviews"), Icon: Cpu },
    {
      slug: "gaming",
      name: "Gaming",
      caption: tr("Jogos, lives e edits", "Games, streams and edits"),
      Icon: Gamepad2,
    },
    {
      slug: "projects",
      name: tr("Projetos", "Projects"),
      caption: tr("Desenvolvimento e apps", "Development and apps"),
      Icon: CodeXml,
    },
    {
      slug: "vlogs",
      name: "Lifestyle",
      caption: tr("Rotina e bastidores", "Life behind the scenes"),
      Icon: Layers,
    },
  ] as const;
}

function useCarousel(count: number, initial: number) {
  const [index, setIndex] = useState(initial);
  const position = useRef({ x: 0, y: 0, id: -1 });
  const skipClick = useRef(false);
  const select = (i: number) => setIndex((i + count) % count);
  const step = (d: number) => setIndex((i) => (i + d + count) % count);
  const offset = (i: number) => {
    const delta = (i - index + count) % count;
    return delta > count / 2 ? delta - count : delta;
  };
  const drag = {
    onPointerDown(e: ReactPointerEvent<HTMLElement>) {
      if (!e.isPrimary || e.button !== 0) return;
      skipClick.current = false;
      position.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    },
    onPointerMove(e: ReactPointerEvent<HTMLElement>) {
      const start = position.current;
      if (e.pointerId !== start.id) return;
      const dx = e.clientX - start.x,
        dy = e.clientY - start.y;
      if (Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy)) {
        skipClick.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        e.currentTarget.style.setProperty("--drag", clamp(dx * 0.45, -90, 90) + "px");
      }
    },
    onPointerUp(e: ReactPointerEvent<HTMLElement>) {
      const start = position.current;
      if (e.pointerId !== start.id) return;
      const dx = e.clientX - start.x;
      if (Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(e.clientY - start.y)) {
        step(dx > 0 ? -1 : 1);
        skipClick.current = true;
      }
      start.id = -1;
      e.currentTarget.style.removeProperty("--drag");
    },
    onPointerCancel(e: ReactPointerEvent<HTMLElement>) {
      position.current.id = -1;
      e.currentTarget.style.removeProperty("--drag");
    },
    onClickCapture(e: MouseEvent<HTMLElement>) {
      if (skipClick.current && e.detail !== 0) {
        e.preventDefault();
        e.stopPropagation();
        skipClick.current = false;
      }
    },
    onKeyDown(e: KeyboardEvent<HTMLElement>) {
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        step(e.key === "ArrowLeft" ? -1 : 1);
      }
    },
    onDragStart(e: React.DragEvent<HTMLElement>) {
      e.preventDefault();
    },
  };
  return { index, offset, step, select, drag };
}

export function Deck({ lang }: LocaleProps) {
  const items = categories(lang);
  const { offset, select, drag, index } = useCarousel(items.length, 2);
  const tr = t(lang);
  return (
    <div className="deck" aria-label={tr("Temas", "Topics")} role="group">
      <div className="arc" {...drag}>
        {items.map(({ slug, name, caption, Icon }, i) => (
          <div key={slug} className="slot" data-position={i - 2} data-mobile={offset(i)}>
            <a
              className="panel"
              data-tilt
              href={href(lang, slug)}
              onFocus={(e) => {
                if (e.target.matches(":focus-visible") && window.innerWidth < 760) select(i);
              }}
            >
              <Icon strokeWidth={1.45} size={38} />
              <strong>{name}</strong>
              <span>{caption}</span>
            </a>
          </div>
        ))}
      </div>
      <div className="deck-dots">
        {items.map((item, i) => (
          <button key={i} aria-label={item.name} aria-pressed={i === index} onClick={() => select(i)} />
        ))}
      </div>
    </div>
  );
}

export function Spotlight({ lang }: LocaleProps) {
  const tr = t(lang),
    list = clips(lang);
  const shortTitle: Record<string, string> = {
    vice: "Vice City",
    vikings: "Vikings",
    vlog: "Vlog",
    rome: tr("Roma", "Rome"),
    gaming: "CS2",
    tech: "Live",
  };
  const { index, offset, step, select, drag } = useCarousel(list.length, 0);
  const [all, setAll] = useState(false);
  const title = tr("Conteúdos em destaque", "Featured content");
  return (
    <section className="spotlight chapter" id="videos" data-scene aria-label={title}>
      <div className="section-head frame">
        <div>
          <h2>{title}</h2>
          <p>{tr("Uma seleção de vídeos dos meus canais.", "A selection of videos from my channels.")}</p>
        </div>
        <button
          className="all-videos"
          onClick={() => setAll((v) => !v)}
          aria-expanded={all}
          aria-controls="gallery"
        >
          {all ? tr("Ver destaques", "View highlights") : tr("Ver todos os vídeos", "See all videos")}
          {all ? <ChevronUp size={18} /> : <ArrowRight size={18} />}
        </button>
      </div>
      <div className="cinema" hidden={all} aria-roledescription={tr("carrossel", "carousel")}>
        <div className="filmstrip" {...drag}>
          {list.map((clip, i) => {
            const slot = offset(i);
            return (
              <div
                key={clip.url}
                className="film"
                data-rank={slot}
                aria-hidden={Math.abs(slot) > 2}
                style={{ "--side": Math.sign(slot) } as CSSProperties}
              >
                {slot === 0 ? (
                  <a
                    className="poster"
                    href={clip.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-tilt
                    aria-label={tr("Assistir no ", "Watch on ") + clip.platform + " • " + clip.title}
                  >
                    <img src={"/images/" + clip.cover + ".webp"} alt="" loading="lazy" draggable={false} />
                    <div className="caption">
                      <div className="round-play">
                        <Play size={18} fill="currentColor" />
                      </div>
                      <div>
                        <h3>{clip.title}</h3>
                        <span>
                          <NetworkIcon network={clip.platform} />
                          {clip.platform}
                        </span>
                      </div>
                    </div>
                  </a>
                ) : (
                  <button className="poster" onClick={() => select(i)} tabIndex={-1} aria-label={clip.title}>
                    <img src={"/images/" + clip.cover + ".webp"} alt="" loading="lazy" draggable={false} />
                    <span>{shortTitle[clip.cover]}</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
        <div className="controls">
          <button aria-label={tr("Vídeo anterior", "Previous video")} onClick={() => step(-1)}>
            <ArrowLeft size={19} />
          </button>
          {list.map((clip, i) => (
            <button
              className="dot"
              key={i}
              aria-label={clip.title}
              aria-pressed={i === index}
              onClick={() => select(i)}
            />
          ))}
          <button aria-label={tr("Próximo vídeo", "Next video")} onClick={() => step(1)}>
            <ArrowRight size={19} />
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {list[index].title}
        </span>
      </div>
      <div className="frame" hidden={!all} id="gallery">
        {all && <VideoGallery lang={lang} />}
      </div>
    </section>
  );
}
