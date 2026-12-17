import { existsSync } from "node:fs";
import type { ReactNode } from "react";
import type { Metadata } from "next";
import { isWorld, labels, pages, t, worldCopy } from "../../components/data";
import "../style.css";
import "../content.css";
import "../contact.css";
import "../navigation.css";
import "../socials.css";
import "../nitro.css";

import { resolveRoute, type RouteProps } from "../routes";

const signatureFont = ["autography.woff2", "autography.otf"].find((file) =>
  existsSync("public/fonts/" + file),
);

export const dynamicParams = false;
export function generateStaticParams() {
  return pages.flatMap((page) => [{ slug: page ? [page] : [] }, { slug: page ? ["pt", page] : ["pt"] }]);
}

export async function generateMetadata(props: RouteProps): Promise<Metadata> {
  const { lang, page } = await resolveRoute(props);
  const tr = t(lang);
  const name = labels(lang)[page];
  const icons = { icon: "/icon.svg" };
  if (isWorld(page)) {
    const { intro } = worldCopy(lang)[page];
    const topic = {
      ai: tr("Vídeos com IA", "AI videos"),
      gaming: tr("Jogos e lives", "Games and streams"),
      tech: tr("Testes de equipamentos", "Gear reviews"),
      vlogs: tr("Rotina em Portugal", "Life in Portugal"),
    };
    return { title: name + " — " + topic[page] + " | David William", description: intro, icons };
  }

  const title = page === "media-kit" ? tr("Media Kit para marcas", "Media Kit for brands") : name;
  const descriptions = {
    "": tr(
      "Portfólio de David William, criador UGC e desenvolvedor em Ovar, Portugal. Conheça meus vídeos, aplicativos e formatos de parceria.",
      "David William’s portfolio. Explore my work as a UGC creator and developer based in Ovar, Portugal, from videos to apps and brand partnerships.",
    ),
    about: tr(
      "Conheça David William e os bastidores dos vídeos de tecnologia, games e rotina em Portugal.",
      "Meet David William and go behind the scenes of my tech videos, gaming edits and daily life in Portugal.",
    ),
    projects: tr(
      "Conheça DailyVlog, TurboCut, TeacherEN e TeacherFR, meus projetos para gravação, edição de vídeo e estudo de idiomas. Veja o código no GitHub.",
      "Browse DailyVlog, TurboCut, TeacherEN and TeacherFR, my recording, editing and language learning projects on GitHub.",
    ),
    "media-kit": tr(
      "Consulte as visualizações por canal, os formatos de conteúdo e o contato comercial de David William para campanhas em Portugal.",
      "See David William’s channel views, content formats and business contact details for campaigns in Portugal.",
    ),
    contact: tr(
      "Envie uma proposta de campanha para David William com o formato de parceria, o orçamento e os prazos.",
      "Send David William a campaign proposal with your preferred content format, budget and timeline.",
    ),
    partnerships: tr(
      "Escolha entre oito formatos de parceria com David William, de vídeos patrocinados e conteúdo UGC a reviews e cobertura de eventos.",
      "Choose from eight ways to work with David William, including sponsored videos, UGC, product reviews and event coverage.",
    ),
    setup: tr(
      "Explore o Acer Nitro em 3D e veja como organizo a mesa para jogar, transmitir ao vivo e editar vídeos.",
      "Explore my Acer Nitro in 3D and see how I set up my desk for gaming, streaming and editing videos.",
    ),
  };
  return {
    title: page
      ? title + " | David William"
      : tr("David William — Criador UGC e desenvolvedor", "David William — UGC creator and developer"),
    description: descriptions[page],
    icons,
  };
}

export default async function Layout(props: RouteProps & { children: ReactNode }) {
  const { lang, page } = await resolveRoute(props);
  const showSignature = page === "" || page === "about" || page === "media-kit";
  return (
    <html lang={lang === "pt" ? "pt-BR" : "en"}>
      {showSignature && signatureFont && (
        <head>
          <link rel="preload" href={"/fonts/" + signatureFont} as="font" crossOrigin="anonymous" />
          <style>{`@font-face { font-family: Autography; src: url("/fonts/${signatureFont}"); font-display: swap; }`}</style>
        </head>
      )}
      <body id="top">{props.children}</body>
    </html>
  );
}
