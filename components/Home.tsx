import { ArrowUpRight } from "lucide-react";
import { CoverGallery } from "./CoverGallery";
import { Collaborate } from "./Showcase";
import { href, t, type LocaleProps } from "./data";
import styles from "./Home.module.css";

function Biography({ lang }: LocaleProps) {
  const tr = t(lang);
  return (
    <section id="profile" className={styles.profile} aria-labelledby="bio-title">
      <div className={`frame ${styles.spread}`}>
        <div className={styles.bio}>
          <p className="eyebrow">Ovar, Portugal</p>
          <h2 id="bio-title">Bio</h2>
          <p>
            {tr(
              "Sou o David William, criador de conteúdo e desenvolvedor. Gravo vídeos sobre tecnologia, IA e games. Quando saio do setup, levo a câmera para os treinos e para as trilhas.",
              "I’m David William, a content creator and developer. I make videos about technology, AI and gaming. Away from my desk, I take my camera to the gym and out on the trails.",
            )}
          </p>
          <p>
            {tr(
              "Também crio apps para resolver problemas que encontro ao gravar. O DailyVlog, por exemplo, nasceu da vontade de filmar para o YouTube e o TikTok de uma vez só.",
              "I also build apps to solve problems I run into while filming. DailyVlog started when I wanted to shoot for YouTube and TikTok in a single take.",
            )}
          </p>
          <div className="actions">
            <a className="text-link" href={href(lang, "about")}>
              {tr("Sobre mim", "About me")} <ArrowUpRight />
            </a>
            <a className="text-link" href={href(lang, "projects")}>
              {tr("Meus projetos", "My projects")} <ArrowUpRight />
            </a>
          </div>
        </div>
        <div className={styles.collage}>
          <img
            src="/images/david-treino.webp"
            width="900"
            height="1600"
            alt={tr("David de fones na academia", "David wearing headphones at the gym")}
            loading="lazy"
          />
          <img
            src="/images/david-espelho.webp"
            width="900"
            height="1600"
            alt={tr(
              "David com o celular em frente ao espelho",
              "David holding his phone in front of a mirror",
            )}
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}

export function Home({ lang }: LocaleProps) {
  const tr = t(lang);
  return (
    <>
      <section className={styles.cover} aria-labelledby="cover-title">
        <div className={`frame ${styles.stage}`}>
          <a className={styles.identity} href={href(lang, "about")}>
            <span className="signature">David William</span>
            <span className={styles.handle}>@davidwilliamdot</span>
          </a>
          <h1 id="cover-title">
            UGC <span>Creator</span> {tr("Portfólio", "Portfolio")}
          </h1>
          <CoverGallery lang={lang} />
        </div>
      </section>
      <Biography lang={lang} />
      <div className="frame">
        <Collaborate lang={lang} />
      </div>
    </>
  );
}
