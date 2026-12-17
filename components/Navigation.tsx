"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Menu, X } from "lucide-react";
import { labels, href, t, type PageProps, type Page } from "./data";

type MenuName = "lang" | "mobile";
const primaryPages = ["", "about", "projects", "media-kit", "partnerships"] as const;
export function Navigation({ lang, page }: PageProps) {
  const [ready, setReady] = useState(false);
  const [open, setOpen] = useState<MenuName | null>(null);
  const [languageSuffix, setLanguageSuffix] = useState("");
  const container = useRef<HTMLElement>(null);
  const tr = t(lang);
  const titles = labels(lang);
  // The static HTML may appear before React attaches the menu handlers.
  useEffect(() => setReady(true), []);
  const button = (menu: MenuName) => ({
    disabled: !ready,
    onClick: () => {
      if (menu === "lang") {
        const type = new URLSearchParams(location.search).get("type");
        const query = page === "contact" && type && /^\d+$/.test(type) ? "?type=" + type : "";
        setLanguageSuffix(query + location.hash);
      }
      setOpen((o) => (o === menu ? null : menu));
    },
    "aria-expanded": open === menu,
    "aria-controls": menu,
  });
  const link = (slug: Page, label = titles[slug]) => (
    <a
      key={slug}
      href={href(lang, slug)}
      aria-current={page === slug ? "page" : undefined}
      onClick={() => setOpen(null)}
    >
      {label}
    </a>
  );
  useEffect(() => {
    if (!open) return;
    const dismiss = (e: Event) => {
      const target = e.target as Node;
      const trigger = container.current?.querySelector('[aria-controls="' + open + '"]');
      if (!trigger?.contains(target) && !document.getElementById(open)?.contains(target)) setOpen(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        container.current?.querySelector<HTMLButtonElement>('[aria-expanded="true"]')?.focus();
        setOpen(null);
      }
    };
    const desktop = window.matchMedia("(min-width: 960px)");
    const close = () => setOpen(null);
    desktop.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      desktop.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return (
    <header ref={container} className="header">
      <div className="header-inner frame">
        <nav className="desktop-nav" aria-label={tr("Principal", "Main")}>
          {primaryPages.map((slug) => link(slug, slug === "about" ? tr("Sobre", "About") : titles[slug]))}
        </nav>
        <div className="nav-actions">
          <div className="dropdown">
            <button
              {...button("lang")}
              className="language"
              aria-label={tr("PT, idioma português", "EN, language English")}
            >
              {lang.toUpperCase()}
              <ChevronDown size={13} />
            </button>
            <div className="menu-panel lang-panel" id="lang" hidden={open !== "lang"}>
              {(["en", "pt"] as const).map((l) => (
                <a
                  key={l}
                  href={href(l, page) + languageSuffix}
                  hrefLang={l}
                  lang={l}
                  aria-current={lang === l ? "true" : undefined}
                  onClick={(event) => {
                    if (lang === l) event.preventDefault();
                    setOpen(null);
                  }}
                >
                  {l === "pt" ? "Português" : "English"}
                  {lang === l && <Check size={16} />}
                </a>
              ))}
            </div>
          </div>
          <a
            href={page === "contact" ? "#proposal" : href(lang, "contact")}
            className="btn nav-cta"
            aria-current={page === "contact" ? "page" : undefined}
          >
            <span>{titles.contact}</span> <ArrowUpRight size={17} />
          </a>
          <button
            {...button("mobile")}
            aria-label={open === "mobile" ? tr("Fechar menu", "Close menu") : tr("Abrir menu", "Open menu")}
            className="menu-button"
          >
            {open === "mobile" ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
      </div>
      <nav
        className="mobile-panel"
        id="mobile"
        hidden={open !== "mobile"}
        aria-label={tr("Principal", "Main")}
      >
        {primaryPages.map((slug) => link(slug))}
      </nav>
    </header>
  );
}
