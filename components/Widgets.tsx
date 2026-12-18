"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ChevronDown, Send } from "lucide-react";
import { href, offers, t, type LocaleProps } from "./data";
import { messageLimit, privacyTypes } from "./proposal";

type Delivery = "ready" | "sending" | "waiting" | "sent" | "error" | "unconfirmed";

async function sendProposal(form: HTMLFormElement, lang: LocaleProps["lang"], requestId: string) {
  const values = new FormData(form);
  const field = (name: string) => String(values.get(name) ?? "").trim();
  const proposal = {
    requestId,
    language: lang === "en" ? "en" : "pt-BR",
    company: field("company"),
    email: field("email"),
    type: field("type"),
    budget: field("budget"),
    message: field("message"),
  };
  const response = await fetch("/api/proposals/", {
    method: "POST",
    body: JSON.stringify({ ...proposal, _honey: field("_honey") }),
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    credentials: "omit",
    keepalive: true,
    signal: AbortSignal.timeout(20000),
  });
  if (response.status >= 500) return "unconfirmed";
  if (!response.ok) return "error";
  const result = await response.json();
  return response.status === 202 && result?.queued === true ? "sent" : "error";
}

export function Brief({ lang }: LocaleProps) {
  const tr = t(lang);
  const [delivery, setDelivery] = useState<Delivery>("ready");
  const requestId = useRef("");
  const select = useRef<HTMLSelectElement>(null);
  const success = useRef<HTMLHeadingElement>(null);
  const types = offers(lang);
  const sending = delivery === "sending" || delivery === "waiting";
  const sent = delivery === "sent";

  useEffect(() => {
    const index = new URLSearchParams(location.search).get("type");
    const field = select.current;
    if (field && index && /^\d+$/.test(index) && Number(index) + 1 < field.options.length) {
      field.selectedIndex = Number(index) + 1;
    }
  }, [lang, sent]);
  useEffect(() => {
    if (sent) success.current?.focus();
  }, [sent]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    requestId.current ||= crypto.randomUUID();
    setDelivery("sending");
    const timer = window.setTimeout(() => setDelivery("waiting"), 8000);
    try {
      const result = await sendProposal(form, lang, requestId.current);
      if (result === "sent") requestId.current = "";
      setDelivery(result);
    } catch {
      setDelivery("unconfirmed");
    } finally {
      window.clearTimeout(timer);
    }
  }

  if (sent) {
    return (
      <div id="proposal" className="brief receipt" role="status">
        <Check size={30} aria-hidden="true" />
        <h2 tabIndex={-1} ref={success}>
          {tr("Proposta recebida", "Proposal received")}
          <b>.</b>
        </h2>
        <p>
          {tr(
            "Obrigado pelo contato! Você vai receber uma confirmação por e-mail. Para acrescentar algo, responda à mensagem.",
            "Thanks for getting in touch! You’ll receive a confirmation email. Reply to it if you’d like to add anything.",
          )}
        </p>
        <button type="button" className="text-link" onClick={() => setDelivery("ready")}>
          {tr("Enviar outra proposta", "Send another proposal")}
        </button>
      </div>
    );
  }

  return (
    <div id="proposal" className="brief">
      <form method="post" action="/api/proposals/" onSubmit={submit} aria-busy={sending}>
        <input type="text" name="_honey" tabIndex={-1} autoComplete="off" hidden />
        <label>
          {tr("Nome ou empresa", "Name or company")}
          <input
            disabled={sending}
            name="company"
            required
            pattern=".*\S.*"
            autoComplete="organization"
            maxLength={70}
          />
        </label>
        <label>
          {tr("E-mail profissional", "Business email")}
          <input disabled={sending} name="email" type="email" required autoComplete="email" maxLength={120} />
        </label>
        <label>
          {tr("Assunto", "Subject")}
          <span className="select-wrap">
            <select
              disabled={sending}
              ref={select}
              required
              name="type"
              defaultValue=""
              onChange={(event) => {
                const url = new URL(location.href);
                url.searchParams.set("type", String(event.currentTarget.selectedIndex - 1));
                history.replaceState(history.state, "", url);
              }}
            >
              <option value="" disabled>
                {tr("Selecione um formato", "Choose a format")}
              </option>
              {types.map((k) => (
                <option key={k}>{k}</option>
              ))}
              <option>{tr("Outro", "Other")}</option>
              <option>{privacyTypes[lang]}</option>
            </select>
            <ChevronDown size={16} />
          </span>
        </label>
        <label>
          {tr("Orçamento (opcional)", "Budget (optional)")}
          <input disabled={sending} name="budget" maxLength={40} />
        </label>
        <label>
          {tr("Mensagem", "Message")}
          <textarea
            disabled={sending}
            name="message"
            rows={4}
            required
            maxLength={messageLimit}
            placeholder={tr(
              "Descreva seu pedido. Para campanhas, inclua produto, canais e prazos.",
              "Describe your request. For campaigns, include the product, channels and dates.",
            )}
            onChange={(e) =>
              e.target.setCustomValidity(
                e.target.value.trim() ? "" : tr("Escreva sua proposta.", "Describe your proposal."),
              )
            }
          />
        </label>
        <button className="btn primary" type="submit" disabled={sending}>
          {sending ? tr("Enviando…", "Sending…") : tr("Enviar proposta", "Send proposal")}
          <Send size={17} aria-hidden="true" />
        </button>
        {delivery === "waiting" && (
          <small role="status">
            {tr(
              "Aguardando confirmação. Mantenha esta página aberta por mais um momento.",
              "Waiting for confirmation. Please keep this page open a little longer.",
            )}
          </small>
        )}
        {delivery === "unconfirmed" && (
          <p role="alert">
            {tr(
              "Não foi possível confirmar o envio. Seus dados continuam aqui. Tente de novo com os mesmos dados.",
              "We couldn't confirm receipt. Your details are still here. Please retry with the same details.",
            )}
          </p>
        )}
        {delivery === "error" && (
          <p role="alert">
            {tr(
              "Não foi possível confirmar o envio. Seus dados continuam no formulário. Tente novamente ou fale comigo pelo Instagram.",
              "We couldn’t confirm delivery. Your details are still here. Try again or reach me on Instagram.",
            )}
          </p>
        )}
        <small>
          {tr(
            "Uso seus dados para responder ao contato. A cópia privada no site expira em 30 dias.",
            "I use your details to respond. The private website copy expires after 30 days.",
          )}{" "}
          <a href={href(lang, "privacy")} target="_blank" rel="noopener noreferrer">
            {tr("Aviso de privacidade", "Privacy notice")} ↗
          </a>
        </small>
      </form>
    </div>
  );
}
