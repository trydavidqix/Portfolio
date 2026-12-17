export type Language = "pt" | "en";
export type LocaleProps = { lang: Language };
export const t = (lang: Language) => (pt: string, en: string) => (lang === "pt" ? pt : en);
export const href = (lang: Language, page: Page = "") =>
  (lang === "pt" ? "/pt/" : "/") + (page ? page + "/" : "");

// Public form identifier issued by FormSubmit for this portfolio.
export const contactFormId = "141d90110744b72f300254e2f69db645";

export const formSubmitUrl = "https://formsubmit.co/ajax/" + contactFormId;

export const channels = {
  Instagram: "https://www.instagram.com/davidwilliamdot/",
  YouTube: "https://www.youtube.com/@Davidwilliamdot",
  TikTok: "https://www.tiktok.com/@davidwilliamdot",
  Twitch: "https://www.twitch.tv/davidwilliamdot",
  Kick: "https://kick.com/davidwilliamdot",
  Facebook: "https://www.facebook.com/davidwilliamdot",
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

export const pages = ["", "about", "projects", "media-kit", "partnerships", "contact"] as const;
export type Page = (typeof pages)[number];
export type PageProps = LocaleProps & { page: Page };
export const labels = (l: Language): Record<Page, string> => ({
  "": t(l)("Início", "Home"),
  about: t(l)("Sobre mim", "About me"),
  projects: t(l)("Projetos", "Projects"),
  "media-kit": "Media Kit",
  partnerships: t(l)("Parcerias", "Partnerships"),
  contact: t(l)("Contato", "Contact"),
});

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
