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
    <html lang="pt-BR">
      <body>
        <main className="frame missing">
          <p className="eyebrow">David William · 404</p>
          <h1>
            Página não encontrada<b>.</b>
          </h1>
          <p className="lead" lang="en">
            Page not found.
          </p>
          <div className="actions">
            <a href="/" className="btn primary">
              <ArrowLeft size={18} />
              Voltar ao início
            </a>
            <a href="/en/" className="btn" lang="en">
              Back to home
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
