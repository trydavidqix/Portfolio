import { Navigation } from "../../components/Navigation";
import { StreamStatus } from "../../components/StreamStatus";
import { Footer } from "../../components/Showcase";
import { Home } from "../../components/Home";
import { Detail } from "../../components/Detail";
import { t } from "../../components/data";
import { resolveRoute, type RouteProps } from "../routes";

export default async function Portfolio(props: RouteProps) {
  const { lang, page } = await resolveRoute(props);
  return (
    <StreamStatus>
      <a className="skip" href="#main">
        {t(lang)("Ir para o conteúdo", "Skip to content")}
      </a>
      <Navigation lang={lang} page={page} />
      <main id="main">{page === "" ? <Home lang={lang} /> : <Detail lang={lang} page={page} />}</main>
      <Footer lang={lang} page={page} />
    </StreamStatus>
  );
}
