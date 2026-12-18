import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { channels, labels, href, t, offers, type LocaleProps, type PageProps } from "./data";
import { ChannelViews } from "./ChannelViews";
import { Brief } from "./Widgets";
import { NetworkIcon } from "./Brand";
import { Collaborate } from "./Showcase";
import { GitHubProjects } from "./GitHubProjects";
import { Privacy } from "./Privacy";

function Proposals({ lang }: LocaleProps) {
  const tr = t(lang);
  const formats = offers(lang);
  return (
    <>
      <p className="eyebrow">{tr("Para marcas e agências", "For brands and agencies")}</p>
      <h1>
        {tr("Parcerias", "Partnerships")}
        <b>.</b>
      </h1>
      <p className="lead">
        {tr(
          "Escolha um formato e me conte sobre o produto, os canais e a data de lançamento. Eu envio uma proposta com cachê fixo, entregas e prazos. Equipamentos e direitos de uso em anúncios são negociados separadamente.",
          "Pick a format and tell me about your product, channels and launch date. I’ll send a fixed-fee quote with deliverables and a timeline. Equipment and paid ad rights are negotiated separately.",
        )}
      </p>
      <div className="offer-grid">
        {formats.map((format, i) => (
          <a href={href(lang, "contact") + "?type=" + i} key={format}>
            <span>0{i + 1}</span>
            {format}
            <ArrowUpRight size={20} />
          </a>
        ))}
      </div>
      <div className="actions">
        <a className="btn primary" href={href(lang, "contact") + "?type=" + formats.length}>
          {tr("Falar sobre outra ideia", "Discuss another idea")}
          <ArrowUpRight size={16} />
        </a>
        <a className="btn secondary" href={href(lang, "media-kit")}>
          Media Kit
          <ArrowUpRight size={16} />
        </a>
      </div>
    </>
  );
}

function ContactLinks() {
  return (
    <div className="contact-links">
      {(["Instagram", "TikTok"] as const).map((network) => (
        <a
          key={network}
          href={channels[network]}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={network}
          title={network}
        >
          <NetworkIcon network={network} />
        </a>
      ))}
    </div>
  );
}

function Kit({ lang }: LocaleProps) {
  const tr = t(lang);
  return (
    <article className="kit">
      <p className="eyebrow">Media Kit • Portugal</p>
      <h1 className="signature">David William</h1>
      <p className="lead">
        {tr(
          "Criador digital em Portugal. Produzo tutoriais de IA, reviews de tecnologia, edits de gaming e vlogs para redes sociais.",
          "Digital creator based in Portugal. I produce AI tutorials, tech reviews, gaming edits and vlogs for social media.",
        )}
      </p>
      <h2>{tr("Visualizações por canal", "Views by channel")}</h2>
      <ChannelViews lang={lang} />
      <h2>{tr("Formatos para marcas", "Brand formats")}</h2>
      <p className="lead">{offers(lang).join("  ·  ")}</p>
      <ContactLinks />
      <div className="actions">
        <a className="btn primary" href={href(lang, "partnerships")}>
          {tr("Propor parceria", "Propose a partnership")}
          <ArrowUpRight size={16} />
        </a>
      </div>
    </article>
  );
}

function Inside({ lang, page }: PageProps) {
  const tr = t(lang);
  switch (page) {
    case "privacy":
      return <Privacy lang={lang} />;
    case "contact":
      return (
        <section className="contact">
          <div>
            <p className="eyebrow">{tr("Contato", "Contact")}</p>
            <h1>
              {tr("Fale comigo", "Get in touch")}
              <b>.</b>
            </h1>
            <p className="lead">
              {tr(
                "Tem uma ideia para uma campanha? Envie sua proposta por aqui ou fale comigo pelo Instagram ou TikTok.",
                "Have a campaign idea? Send your proposal here or reach me on Instagram or TikTok.",
              )}
            </p>
            <ContactLinks />
          </div>
          <Brief lang={lang} />
        </section>
      );
    case "media-kit":
      return <Kit lang={lang} />;
    case "partnerships":
      return <Proposals lang={lang} />;
    case "projects":
      return <GitHubProjects lang={lang} />;
    case "about":
      return (
        <>
          <section className="detail-hero">
            <div>
              <p className="eyebrow">{labels(lang).about}</p>
              <h1 className="signature">David William</h1>
              <p className="lead">
                {tr(
                  "Sou criador de conteúdo e desenvolvedor em Ovar, Portugal. Minha parte favorita de editar é encontrar o ritmo de uma cena. Pode ser o movimento de um carro em Vice City ou o barulho de uma tecla antes de começar a partida.",
                  "I’m a creator and software developer based in Ovar, Portugal. My favourite part of editing is finding the rhythm of a scene. It could be the movement of a car in Vice City or the tap of a key just before a match.",
                )}
              </p>
              <p className="lead">
                {tr(
                  "Quando saio do setup, levo a câmera. É onde entram os treinos, os vlogs e as tentativas que dão errado e acabam virando vídeo.",
                  "When I leave my desk, the camera comes along. That’s where workouts, vlogs and failed attempts that end up becoming videos come in.",
                )}
              </p>
            </div>
            <img
              className="detail-img bio-photo"
              src="/images/david-perfil.webp"
              alt={tr(
                "David William sorrindo em preto e branco",
                "Black and white portrait of David William smiling",
              )}
              width="1080"
              height="1920"
            />
          </section>
          <Collaborate lang={lang} />
        </>
      );
  }
}

export function Detail(props: PageProps) {
  return (
    <div className="frame inside">
      <a className="back" href={href(props.lang)}>
        <ArrowLeft size={16} />
        {labels(props.lang)[""]}
      </a>
      <Inside {...props} />
    </div>
  );
}
