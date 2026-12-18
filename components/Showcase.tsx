import { ArrowDownRight, ArrowUp, ArrowUpRight } from "lucide-react";
import { Socials } from "./Brand";
import { href, labels, t, type LocaleProps, type PageProps } from "./data";

export function Collaborate({ lang }: LocaleProps) {
  const tr = t(lang);
  return (
    <section className="collab band">
      <div>
        <p className="eyebrow">{tr("Para marcas e agências", "For brands and agencies")}</p>
        <h2>
          {tr("Vamos criar juntos", "Let’s create together")}
          <b>?</b>
        </h2>
      </div>
      <div className="actions">
        <a className="btn primary" href={href(lang, "partnerships")}>
          {tr("Parcerias", "Partnerships")}
          <ArrowDownRight size={18} />
        </a>
        <a className="btn secondary" href={href(lang, "media-kit")}>
          Media Kit
          <ArrowUpRight size={18} />
        </a>
      </div>
    </section>
  );
}

export function Footer({ lang, page }: PageProps) {
  const tr = t(lang);
  const links = ["", "about", "projects", "partnerships", "contact", "privacy"] as const;
  const titles = labels(lang);
  return (
    <footer className="frame">
      <div className="footer-main">
        <nav aria-label={tr("Rodapé", "Footer")}>
          {links
            .filter((slug) => slug !== page)
            .map((slug) => (
              <a href={href(lang, slug)} key={slug}>
                {titles[slug]}
              </a>
            ))}
        </nav>
        <Socials lang={lang} label={tr("Redes sociais no rodapé", "Footer social media")} />
      </div>
      <div className="fine">
        <span>© 2026 David William</span>
        <a href="#top">
          {tr("Voltar ao topo", "Back to top")}
          <ArrowUp size={14} />
        </a>
      </div>
    </footer>
  );
}
