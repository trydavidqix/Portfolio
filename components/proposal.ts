export type Proposal = {
  company: string;
  email: string;
  type: string;
  budget: string;
  message: string;
  language: "pt-BR" | "en";
};

export const siteOrigin = "https://davidwilliamdot.vercel.app";
export const privacyTypes = { en: "Privacy request", pt: "Solicitação de privacidade" };
export const messageLimit = 2000;
