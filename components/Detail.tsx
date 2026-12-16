import { ArrowLeft, ArrowUpRight } from "lucide-react";
import {
  channels,
  labels,
  worldCopy,
  href,
  t,
  offers,
  views,
  type LocaleProps,
  type PageProps,
  type World,
} from "./data";
import { Brief, CopyText, PrintKit, VideoGallery } from "./Widgets";
import { NetworkIcon, Socials } from "./Brand";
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
          <span>{mode.toUpperCase()}</span>
          <h3>{gear}</h3>
          <p>{copy}</p>
        </article>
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
        {world === "tech" ? <TechNotes lang={lang} /> : <VideoGallery lang={lang} list={world} />}
      </section>
    </>
  );
}

function Proposals({ lang }: LocaleProps) {
  const tr = t(lang);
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
        {offers(lang).map((format, i) => (
          <a href={href(lang, "contact") + "?type=" + i} key={format}>
            <span>0{i + 1}</span>
            {format}
            <ArrowUpRight size={20} />
          </a>
        ))}
      </div>
      <div className="actions">
        <a className="btn primary" href={href(lang, "contact")}>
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

function Kit({ lang }: LocaleProps) {
  const tr = t(lang);
  return (
    <article className="kit">
      <p className="eyebrow">Media Kit • Portugal</p>
      <h1>
        David William<b>.</b>
      </h1>
      <p className="lead">
        {tr(
          "Criador digital em Portugal. Produzo tutoriais de IA, reviews de tecnologia, edits de gaming e vlogs para redes sociais.",
          "Digital creator based in Portugal. I produce AI tutorials, tech reviews, gaming edits and vlogs for social media.",
        )}
      </p>
      <h2>{tr("Visualizações por canal", "Views by channel")}</h2>
      <div className="stats">
        {views.map(({ channel, value }) => (
          <a href={channels[channel]} key={channel} target="_blank" rel="noopener noreferrer">
            <span>
              <NetworkIcon network={channel} />
              {channel}
              <ArrowUpRight size={16} />
            </span>
            <strong>{value.toLocaleString(lang === "pt" ? "pt-BR" : "en-US")}</strong>
          </a>
        ))}
      </div>
      <p className="source">
        Metricool ·{" "}
        {tr(
          "15 nov a 14 dez de 2026 · Soma das visualizações diárias disponíveis. Cada rede usa seu próprio critério de contagem.",
          "15 Nov to 14 Dec 2026 · Sum of available daily views. Each platform uses its own counting method.",
        )}
      </p>
      <h2>{tr("Formatos para marcas", "Brand formats")}</h2>
      <p className="lead">{offers(lang).join("  ·  ")}</p>
      <p className="handle">Instagram • @davidwilliamdot</p>
      <div className="actions">
        <a className="btn primary" href={href(lang, "partnerships")}>
          {tr("Propor parceria", "Propose a partnership")}
          <ArrowUpRight size={16} />
        </a>
        <PrintKit lang={lang} />
      </div>
    </article>
  );
}

function Lab({ lang }: LocaleProps) {
  const tr = t(lang);
  const prompts = [
    [
      tr("Roteiro curto", "Short script"),
      tr(
        "Crie um roteiro de 30 segundos sobre [tema] para [público]. Abra com uma pergunta específica. Divida o vídeo em cinco cenas, indique a duração de cada uma e separe a fala do que aparece na tela. Sinalize alegações que precisam de fonte.",
        "Write a 30-second script about [topic] for [audience]. Start with a specific question. Give me five timed scenes with separate dialogue and visuals. Flag claims that need sources.",
      ),
    ],
    [
      tr("Direção de arte", "Art direction"),
      tr(
        "Descreva três enquadramentos para [cena]. Mantenha os personagens, o figurino e a hora do dia consistentes. Varie a distância da câmera. Para cada opção, descreva o primeiro plano, o fundo e a direção da luz.",
        "Describe three shots for [scene]. Keep the characters, wardrobe and time of day consistent. Vary camera distance. For each option, describe foreground, background and light direction.",
      ),
    ],
    [
      tr("Review de produto", "Product review"),
      tr(
        "Organize minhas notas sobre [produto] em um roteiro. Separe observações, opinião e pontos que ainda preciso testar. Não invente especificações. Termine com uma situação em que eu recomendaria o produto e outra em que não. Notas — [cole aqui].",
        "Turn my notes on [product] into a script. Separate observations, opinions and items I should still test. Don’t invent specs. End with one use case where I’d recommend it and another where I wouldn’t. Notes — [paste here].",
      ),
    ],
  ];
  return (
    <>
      <p className="eyebrow">AI Lab</p>
      <h1>
        DW AI Hub<b>.</b>
      </h1>
      <p className="lead">
        {tr(
          "Prompts para o processo criativo. Copie e substitua os trechos entre colchetes pelos detalhes do seu vídeo.",
          "Prompts for your creative process. Copy one and replace the bracketed terms with details about your video.",
        )}
      </p>
      <div className="prompt-list">
        {prompts.map(([title, text]) => (
          <article key={title}>
            <h3>{title}</h3>
            <p>{text}</p>
            <CopyText lang={lang} text={text} label={tr("Copiar prompt", "Copy prompt")} />
          </article>
        ))}
      </div>
    </>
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
                "Tem uma ideia para uma campanha? Monte sua proposta ou me chame direto no Instagram.",
                "Have a campaign idea? Put your proposal together or contact me directly on Instagram.",
              )}
            </p>
            <a href={channels.Instagram} target="_blank" rel="noopener noreferrer" className="text-link">
              <NetworkIcon network="Instagram" />
              @davidwilliamdot
              <ArrowUpRight size={16} />
            </a>
          </div>
          <Brief lang={lang} />
        </section>
      );
    case "media-kit":
      return <Kit lang={lang} />;
    case "partnerships":
      return <Proposals lang={lang} />;
    case "tools":
      return <Lab lang={lang} />;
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
          <a className="text-link" href={href(lang) + "#nitro"}>
            {tr("Explorar a mesa em 3D", "Explore the desk in 3D")} <ArrowUpRight size={18} />
          </a>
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
              <h1>
                David William<b>.</b>
              </h1>
              <p className="lead">
                {tr(
                  "Sou criador digital e moro em Portugal. Minha parte favorita de editar é encontrar o ritmo de uma cena. Pode ser o movimento de um carro em Vice City ou o barulho de uma tecla antes de começar a partida.",
                  "I’m a digital creator living in Portugal. My favourite part of editing is finding the rhythm of a scene. It could be the movement of a car in Vice City or the tap of a key just before a match.",
                )}
              </p>
              <p className="lead">
                {tr(
                  "Quando saio do setup, levo a câmera. É onde entram os treinos, os vlogs e as tentativas que dão errado e acabam virando vídeo.",
                  "When I leave my desk, the camera comes along. That’s where workouts, vlogs and failed attempts that end up becoming videos come in.",
                )}
              </p>
              <Socials lang={lang} />
            </div>
            <img
              className="detail-img bio-photo"
              src="/images/david.webp"
              alt=""
              width="1254"
              height="1254"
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
        <Nitro lang={props.lang} standalone />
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
