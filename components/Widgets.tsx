"use client";

import { useState, useEffect, useRef, type FormEvent } from "react";
import { Play, ArrowUpRight, ArrowRight, Check, Copy, Download, ChevronDown } from "lucide-react";
import { channels, clips, offers, t, type LocaleProps, type World } from "./data";
import { NetworkIcon } from "./Brand";

export function VideoGallery({ lang, list }: LocaleProps & { list?: World }) {
  const tr = t(lang);
  const filters = [tr("Todos", "All"), "Instagram", "YouTube", "TikTok"];
  const [filter, setFilter] = useState(0);
  const shown = clips(lang).filter((c) =>
    list ? c.world === list : !filter || c.platform === filters[filter],
  );
  return (
    <div className="gallery">
      {!list && (
        <div className="filters" role="group" aria-label={tr("Filtrar vídeos", "Filter videos")}>
          {filters.map((name, i) => (
            <button type="button" aria-pressed={i === filter} onClick={() => setFilter(i)} key={name}>
              {name}
            </button>
          ))}
        </div>
      )}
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
    </div>
  );
}

export function PrintKit({ lang }: LocaleProps) {
  return (
    <button className="btn secondary" onClick={() => window.print()}>
      {t(lang)("Salvar em PDF", "Save as PDF")}
      <Download size={17} />
    </button>
  );
}

export function CopyText({ lang, text, label }: LocaleProps & { text: string; label: string }) {
  const tr = t(lang);
  const [status, setStatus] = useState<"idle" | "success" | "manual">("idle");
  useEffect(() => {
    if (status !== "success") return;
    const timeout = setTimeout(() => setStatus("idle"), 3000);
    return () => clearTimeout(timeout);
  }, [status]);
  return (
    <>
      <button
        className="btn secondary"
        type="button"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(text);
            setStatus("success");
          } catch {
            setStatus("manual");
          }
        }}
        aria-live="polite"
      >
        {status === "success" ? (
          <>
            {tr("Copiado", "Copied")}
            <Check size={17} />
          </>
        ) : (
          <>
            {label}
            <Copy size={17} />
          </>
        )}
      </button>
      {status === "manual" && (
        <label>
          {tr("Selecione e copie o texto abaixo.", "Select and copy the text below.")}
          <textarea rows={5} readOnly defaultValue={text} onFocus={(e) => e.target.select()} />
        </label>
      )}
    </>
  );
}

export function Brief({ lang }: LocaleProps) {
  const tr = t(lang);
  const [brief, setBrief] = useState("");
  const ref = useRef<HTMLSelectElement>(null);
  const summary = useRef<HTMLHeadingElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const types = offers(lang);
  useEffect(() => {
    const type = new URLSearchParams(location.search).get("type");
    if (ref.current && type && types[Number(type)]) ref.current.value = types[Number(type)];
  }, [lang]);
  useEffect(() => {
    if (brief) summary.current?.focus();
  }, [brief]);

  function prepare(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) || "").trim();
    setBrief(
      [
        tr("Olá, David! Somos da ", "Hi David! We’re from ") + get("company") + ".",
        tr("Queremos conversar sobre ", "We’d like to discuss ") + get("type") + ".",
        get("message"),
        get("budget") && tr("Orçamento de ", "Our budget is ") + get("budget"),
        tr("Contato • ", "Contact • ") + get("email"),
      ]
        .filter(Boolean)
        .join("\n\n"),
    );
  }
  return (
    <div className="brief">
      <form onSubmit={prepare} ref={form} hidden={!!brief}>
        <label>
          {tr("Nome da empresa", "Company name")}
          <input name="company" required pattern=".*\S.*" autoComplete="organization" maxLength={70} />
        </label>
        <label>
          {tr("E-mail profissional", "Business email")}
          <input name="email" type="email" required autoComplete="email" maxLength={120} />
        </label>
        <label>
          {tr("Tipo de parceria", "Partnership type")}
          <span className="select-wrap">
            <select ref={ref} required name="type" defaultValue="">
              <option value="" disabled>
                {tr("Selecione um formato", "Choose a format")}
              </option>
              {types.map((k) => (
                <option key={k}>{k}</option>
              ))}
              <option>{tr("Outro", "Other")}</option>
            </select>
            <ChevronDown size={16} />
          </span>
        </label>
        <label>
          {tr("Orçamento (opcional)", "Budget (optional)")}
          <input name="budget" maxLength={40} />
        </label>
        <label>
          {tr("Proposta", "Proposal")}
          <textarea
            name="message"
            rows={4}
            required
            maxLength={600}
            placeholder={tr(
              "Conte um pouco sobre a campanha e os prazos.",
              "Tell me about your campaign and timeline.",
            )}
            onChange={(e) =>
              e.target.setCustomValidity(
                e.target.value.trim() ? "" : tr("Escreva sua proposta.", "Describe your proposal."),
              )
            }
          />
        </label>
        <button className="btn primary" type="submit">
          {tr("Preparar proposta", "Prepare proposal")}
          <ArrowRight size={18} />
        </button>
        <small>
          {tr(
            "Você poderá revisar e copiar a mensagem antes de enviá-la pelo Instagram.",
            "Review and copy your message before sending it on Instagram.",
          )}
        </small>
      </form>
      {brief && (
        <div className="review">
          <h2 ref={summary} tabIndex={-1}>
            {tr("Sua proposta", "Your proposal")}
            <b>.</b>
          </h2>
          <p>
            {tr(
              "Copie a proposta, abra o Instagram e cole o texto em uma mensagem para @davidwilliamdot.",
              "Copy the proposal, open Instagram and paste it into a message to @davidwilliamdot.",
            )}
          </p>
          <pre>{brief}</pre>
          <div className="actions">
            <CopyText lang={lang} text={brief} label={tr("Copiar proposta", "Copy proposal")} />
            <a href={channels.Instagram} target="_blank" rel="noopener noreferrer" className="btn primary">
              {tr("Abrir Instagram", "Open Instagram")}
              <ArrowUpRight size={16} />
            </a>
          </div>
          <button
            type="button"
            className="text-link"
            onClick={() => {
              setBrief("");
              requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
            }}
          >
            {tr("Editar proposta", "Edit proposal")}
          </button>
        </div>
      )}
    </div>
  );
}
