import { ArrowLeft, ArrowUpRight, Play } from "lucide-react";
import {
  channels,
  clips,
  labels,
  worldCopy,
  href,
  t,
  offers,
  type LocaleProps,
  type PageProps,
  type World,
} from "./data";
import { ChannelViews } from "./ChannelViews";
import { Brief } from "./Widgets";
import { NetworkIcon } from "./Brand";
import { Collaborate } from "./Showcase";
import { Nitro } from "./Nitro";
import { GitHubProjects } from "./GitHubProjects";

function TechNotes({ lang }: LocaleProps) {
  const tr = t(lang);
  return (
    <div className="notes">
      {[
        [
          tr("Teclado e mouse", "Keyboard and mouse"),
          tr(
            "Jogo a mesma sequência antes e depois de uma troca. Reparo nos comandos que erro e gravo o som das teclas perto do microfone.",
            "I play the same sequence before and after a change. I keep track of missed inputs and record how the keys sound near the mic.",
          ),
        ],
        [
          tr("Áudio", "Audio"),
          tr(
            "Gravo uma fala com a partida ao fundo. Ouço com fones e depois no celular para perceber onde a voz se perde.",
            "I record a voice track with a game in the background. I listen on headphones and then on my phone to hear where my voice gets lost.",
          ),
        ],
        [
          tr("Câmera e luz", "Camera and lighting"),
          tr(
            "Mantenho o mesmo enquadramento e mudo uma luz de cada vez. Comparo o tom da pele e os detalhes nas sombras depois de exportar o vídeo.",
            "I keep the framing fixed and change one light at a time. After exporting, I compare skin tones and detail in the shadows.",
          ),
        ],
      ].map(([title, desc], i) => (
        <article key={title}>
          <span>0{i + 1}</span>
          <h3>{title}</h3>
          <p>{desc}</p>
        </article>
      ))}
    </div>
  );
}

function Workstation({ lang }: LocaleProps) {
  const tr = t(lang);
  const modes = [
    [
      tr("Para jogar", "Gaming"),
      tr("Teclado, mouse e fones", "Keyboard, mouse and headset"),
      tr(
        "Deixo o centro da mesa livre para mover o mouse e separo o áudio da partida da minha voz para ter mais controle na edição.",
        "I keep the middle of the desk clear for mouse movement and record my voice separately from the game for more control in the edit.",
      ),
    ],
    [
      tr("Para transmitir", "Streaming"),
      tr("Microfone, câmera e luz", "Microphone, camera and light"),
      tr(
        "Posiciono o microfone fora do enquadramento e uso uma luz lateral suave. Antes de entrar ao vivo, gravo um teste curto para conferir a sincronia.",
        "I position the microphone just outside the frame and use a soft side light. Before going live I record a quick test to check sync.",
      ),
    ],
    [
      tr("Para editar", "Editing"),
      tr("Monitor e celular", "Monitor and phone"),
      tr(
        "Faço a montagem no monitor e vejo o vídeo no celular antes de publicar. É onde confiro o tamanho das legendas e os cortes do formato vertical.",
        "I cut on the monitor and review the video on my phone before posting. That’s where I check caption sizes and the vertical crop.",
      ),
    ],
  ];
  return (
    <div className="notes">
      {modes.map(([mode, gear, copy]) => (
        <article key={mode}>
          <span className="mode">{mode}</span>
          <h3>{gear}</h3>
          <p>{copy}</p>
        </article>
      ))}
    </div>
  );
}

function VideoGallery({ lang, world }: LocaleProps & { world: World }) {
  const shown = clips(lang).filter((clip) => clip.world === world);
  return (
    <div className="videos">
      {shown.map((c) => (
        <a className="clip" key={c.url} href={c.url} target="_blank" rel="noopener noreferrer">
          <div className="cover">
            <img alt="" src={"/images/" + c.cover + ".webp"} loading="lazy" width="832" height="464" />
            <span>
              <Play size={18} fill="currentColor" />
            </span>
          </div>
          <span className="channel">
            <NetworkIcon network={c.platform} />
            {c.platform}
          </span>
          <h3>
            {c.title}
            <ArrowUpRight size={18} />
          </h3>
        </a>
      ))}
    </div>
  );
}

function WorldPage({ lang, world }: LocaleProps & { world: World }) {
  const tr = t(lang);
  const data = worldCopy(lang)[world];
  return (
    <>
      <section className="detail-hero">
        <div>
          <p className="eyebrow">{data.kicker}</p>
          <h1>
            {labels(lang)[world]}
            <b>.</b>
          </h1>
          <p className="lead">{data.intro}</p>
          {"more" in data && (
            <a className="btn primary" href={href(lang, data.more)}>
              {data.link}
              <ArrowUpRight size={18} />
            </a>
          )}
        </div>
        <img className="detail-img" src={"/images/" + world + ".webp"} alt="" width="764" height="508" />
      </section>
      <section className="band">
        <h2>
          {world === "tech" ? tr("Como eu testo", "How I test") : tr("Para assistir", "Watch now")}
          <b>.</b>
        </h2>
        {world === "tech" ? <TechNotes lang={lang} /> : <VideoGallery lang={lang} world={world} />}
      </section>
    </>
  );
}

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
          "Escolha um formato para começar sua proposta. Podemos combinar entregas para contar a história do seu produto, do primeiro contato ao uso no dia a dia.",
          "Choose a format to start your proposal. We can combine deliverables to tell your product’s story, from first impressions to everyday use.",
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
    case "setup":
      return (
        <>
          <h2>
            {tr("Minha mesa", "My desk")}
            <b>.</b>
          </h2>
          <p className="lead">
            {tr(
              "Uma mesa, três usos. Veja como organizo os equipamentos para cada etapa de um vídeo de gaming.",
              "One desk, three uses. Here’s how I arrange my gear for each stage of making a gaming video.",
            )}
          </p>
          <img
            className="setup-img"
            src="/images/desk.webp"
            alt={tr(
              "Minha mesa com três telas, teclado, microfone e PS5",
              "My desk with three screens, keyboard, microphone and PS5",
            )}
            width="720"
            height="720"
            loading="lazy"
          />
          <Workstation lang={lang} />
          <a className="text-link" href={href(lang, "partnerships")}>
            {tr("Propor um teste de produto", "Pitch a product test")}
            <ArrowUpRight size={18} />
          </a>
        </>
      );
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
    default:
      return <WorldPage world={page as World} lang={lang} />;
  }
}

export function Detail(props: PageProps) {
  if (props.page === "setup") {
    return (
      <>
        <Nitro lang={props.lang} />
        <div id="mesa" className="frame inside band">
          <Inside {...props} />
        </div>
      </>
    );
  }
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
