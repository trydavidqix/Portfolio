"use client";

import { useEffect, useRef, useState } from "react";
import { Send, Check, ChevronDown, Menu, X } from "lucide-react";
import { Logo, Socials } from "./Brand";
import { labels, href, t, type PageProps, type Page } from "./data";

type MenuName = "lang" | "mobile";
export function Navigation({ lang, page }: PageProps) {
  const [open, setOpen] = useState<MenuName | null>(null);
  const container = useRef<HTMLElement>(null);
  const tr = t(lang);
  const titles = labels(lang);
  const universe = tr("Universo", "Universe");
  const button = (menu: MenuName) => ({
    onClick: () => setOpen((o) => (o === menu ? null : menu)),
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
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [open]);

  return (
    <>
      <header ref={container} className={page === "" ? "header frame home-nav" : "header frame"}>
        <Logo lang={lang} />
        <nav className="desktop-nav" aria-label={tr("Principal", "Main")}>
          {link("")}
          {link("about", tr("Sobre", "About"))}
          {link("projects")}
          {link("setup", "Setup")}
          {link("media-kit")}
          {link("partnerships")}
        </nav>
        <div className="nav-actions">
          <div className="dropdown">
            <button
              {...button("lang")}
              className="language"
              aria-label={tr("Idioma, português", "Language, English")}
            >
              {lang.toUpperCase()}
              <ChevronDown size={13} />
            </button>
            <div className="menu-panel lang-panel" id="lang" hidden={open !== "lang"}>
              {(["pt", "en"] as const).map((l) => (
                <a key={l} href={href(l, page)} hrefLang={l} lang={l} onClick={() => setOpen(null)}>
                  {l === "pt" ? "Português" : "English"}
                  {lang === l && <Check size={16} />}
                </a>
              ))}
            </div>
          </div>
          <a href={href(lang, "contact")} className="btn nav-cta" aria-label={titles.contact}>
            <span>{titles.contact}</span> <Send size={17} />
          </a>
          <button
            {...button("mobile")}
            aria-label={open === "mobile" ? tr("Fechar menu", "Close menu") : tr("Abrir menu", "Open menu")}
            className="menu-button"
          >
            {open === "mobile" ? <X size={25} /> : <Menu size={25} />}
          </button>
        </div>
        <div className="mobile-panel" id="mobile" hidden={open !== "mobile"}>
          <nav aria-label={tr("Navegação", "Navigation")}>
            {link("")}
            {link("about")}
            {link("media-kit")}
            {link("contact")}
            <span className="eyebrow">{universe}</span>
            {link("setup")}
            {link("projects")}
            {link("tools")}
            {link("partnerships")}
          </nav>
          <Socials lang={lang} />
        </div>
      </header>
      {page === "" && (
        <div className="home-networks">
          <Socials lang={lang} />
        </div>
      )}
    </>
  );
}
