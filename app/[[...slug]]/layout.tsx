import type { ReactNode } from "react";
import type { Metadata } from "next";
import { labels, pages, t } from "../../components/data";
import "../style.css";
import "../content.css";
import "../universe.css";
import "../nitro.css";
import "../workstation.css";

import { resolveRoute, type RouteProps } from "../routes";

export const dynamicParams = false;
export function generateStaticParams() {
  return pages.flatMap((page) => [{ slug: page ? [page] : [] }, { slug: page ? ["en", page] : ["en"] }]);
}

export async function generateMetadata(props: RouteProps): Promise<Metadata> {
  const { lang, page } = await resolveRoute(props);
  const title = page ? labels(lang)[page] + " | David William" : "David William — Creator Universe";
  return {
    title,
    description: t(lang)(
      "David William, criador digital em Portugal. Vídeos sobre inteligência artificial, tecnologia, gaming e a vida fora das telas.",
      "David William, digital creator based in Portugal. Videos about artificial intelligence, technology, gaming and life off screen.",
    ),
    icons: { icon: "/icon.svg" },
  };
}

export default async function Layout(props: RouteProps & { children: ReactNode }) {
  const { lang } = await resolveRoute(props);
  return (
    <html lang={lang === "pt" ? "pt-BR" : "en"}>
      <body id="top">{props.children}</body>
    </html>
  );
}
