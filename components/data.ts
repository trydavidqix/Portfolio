export type Language = "pt" | "en";
export type LocaleProps = { lang: Language };
export const t = (lang: Language) => (pt: string, en: string) => (lang === "pt" ? pt : en);
export const href = (lang: Language, page = "") => (lang === "pt" ? "/" : "/en/") + (page ? page + "/" : "");

export const channels = {
  Instagram: "https://www.instagram.com/davidwilliamdot/",
  YouTube: "https://www.youtube.com/channel/UCA1m2QRYxBGoMxHWkjLT3Vw",
  TikTok: "https://www.tiktok.com/@davidwilliamdot",
  Twitch: "https://www.twitch.tv/davidwilliamdot",
  Kick: "https://kick.com/davidwilliamdot",
  Facebook: "https://www.facebook.com/1481506275037179",
  GitHub: "https://github.com/trydavidqix",
};
export type Network = keyof typeof channels;

export const broadcasts: Partial<Record<Network, string>> = {
  Instagram: channels.Instagram + "live/",
  YouTube: channels.YouTube + "/live",
  TikTok: channels.TikTok + "/live",
  Twitch: channels.Twitch,
  Kick: channels.Kick,
  Facebook: channels.Facebook + "/live/",
};

export const worlds = ["ai", "tech", "gaming", "vlogs"] as const;
export type World = (typeof worlds)[number];
export const pages = [
  "",
  ...worlds,
  "about",
  "setup",
  "projects",
  "tools",
  "media-kit",
  "partnerships",
  "contact",
] as const;
export type Page = (typeof pages)[number];
export type PageProps = LocaleProps & { page: Page };
export const labels = (l: Language): Record<Page, string> => ({
  "": t(l)("Início", "Home"),
  ai: "AI Lab",
  tech: "Tech Lab",
  gaming: "Gaming Arena",
  vlogs: "Real Life",
  about: t(l)("Sobre mim", "About me"),
  setup: t(l)("Meu setup", "My setup"),
  projects: t(l)("Projetos", "Projects"),
  tools: "DW AI Hub",
  "media-kit": "Media Kit",
  partnerships: t(l)("Parcerias", "Partnerships"),
  contact: t(l)("Contato", "Contact"),
});
export const worldCopy = (lang: Language) => {
  const tr = t(lang);
  return {
    ai: {
      kicker: tr("Inteligência artificial", "Artificial intelligence"),
      intro: tr(
        "De um roteiro de 30 segundos a uma viagem pela Roma Antiga. Aqui eu exploro como a IA pode mudar o jeito de contar histórias.",
        "From a 30-second script to a trip to ancient Rome. This is where I explore how AI can change the way we tell stories.",
      ),
      more: "tools",
      link: tr("Explorar prompts", "Explore prompts"),
    },
    tech: {
      kicker: tr("Tecnologia", "Technology"),
      intro: tr(
        "O que muda quando troco uma peça do setup? Coloco os equipamentos à prova em gravações, edições e partidas.",
        "What changes when I switch out part of my setup? I put gear to the test in recordings, edits and matches.",
      ),
      more: "setup",
      link: tr("Conhecer o setup", "Explore the setup"),
    },
    gaming: {
      kicker: "Gaming",
      intro: tr(
        "O som original de uma partida de CS2, a batida certa e uma noite em Vice City. Meus edits, melhores jogadas e lives ficam aqui.",
        "The sound of a CS2 match, the perfect beat and a night in Vice City. Explore my edits, gameplay highlights and live streams.",
      ),
    },
    vlogs: {
      kicker: "Lifestyle",
      intro: tr(
        "O que acontece quando desligo o PC. Treino, rotina em Portugal e os bastidores que quase nunca entram no corte final.",
        "Life after I shut down the PC. Training, daily life in Portugal and the moments that rarely make the final cut.",
      ),
      more: "about",
      link: tr("Mais sobre mim", "More about me"),
    },
  };
};

export type Clip = { title: string; platform: Network; url: string; cover: string; world: World };
export const clips = (lang: Language): Clip[] => {
  const tr = t(lang);
  return [
    {
      title: tr("Uma noite em Vice City", "One night in Vice City"),
      platform: "Instagram",
      url: "https://www.instagram.com/reel/DgTK8pOCpII/",
      cover: "vice",
      world: "gaming",
    },
    {
      title: tr("Conheci os vikings", "No Horned Helmets: I Met the Vikings"),
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=t0EpKgaSf_4",
      cover: "vikings",
      world: "ai",
    },
    {
      title: tr("Como NÃO gravar um vlog", "How NOT to film a vlog"),
      platform: "Instagram",
      url: "https://www.instagram.com/reel/Dg3V1IlJsv6/",
      cover: "vlog",
      world: "vlogs",
    },
    {
      title: tr("Perdido no Coliseu", "I Got Lost Inside the Colosseum"),
      platform: "YouTube",
      url: "https://www.youtube.com/watch?v=D7aj_fWaKbA",
      cover: "rome",
      world: "ai",
    },
    {
      title: "REWIND • CS2",
      platform: "TikTok",
      url: "https://www.tiktok.com/@davidwilliamdot/video/7718453906698767638",
      cover: "gaming",
      world: "gaming",
    },
    {
      title: tr("Melhores momentos da live", "Stream highlights"),
      platform: "TikTok",
      url: "https://www.tiktok.com/@davidwilliamdot/video/7716256455480888598",
      cover: "tech",
      world: "gaming",
    },
  ];
};

// Metricool, 15 Nov – 14 Dec 2026, Europe/Lisbon. Sum of daily views reported by each platform.
export const views: { channel: Network; value: number }[] = [
  { channel: "YouTube", value: 27463 },
  { channel: "TikTok", value: 21714 },
  { channel: "Facebook", value: 14188 },
  { channel: "Instagram", value: 5455 },
];
export const offers = (l: Language) => {
  const tr = t(l);
  return [
    tr("Vídeo patrocinado", "Sponsored video"),
    tr("Review de produto", "Product review"),
    "Unboxing",
    tr("Conteúdo UGC", "UGC content"),
    tr("Tutorial de IA", "AI tutorial"),
    tr("Embaixador de marca", "Brand ambassador"),
    tr("Acesso antecipado", "Early access"),
    tr("Cobertura de evento", "Event coverage"),
  ];
};
