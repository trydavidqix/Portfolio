import type { Metadata } from "next";
import { ArrowLeft } from "lucide-react";
import "./style.css";

export const metadata: Metadata = {
  title: "404 | David William",
  icons: { icon: "/icon.svg" },
  robots: { index: false },
};

export default function NotFound() {
  return (
    <html lang="en">
      <body>
        <main className="frame missing">
          <p className="eyebrow">David William · 404</p>
          <h1>
            Page not found<b>.</b>
          </h1>
          <p className="lead" lang="pt-BR">
            Página não encontrada.
          </p>
          <div className="actions">
            <a href="/" className="btn primary">
              <ArrowLeft size={18} />
              Back to home
            </a>
            <a href="/pt/" className="btn" lang="pt-BR">
              Voltar ao início
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
