"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, ChevronDown, Send } from "lucide-react";
import { contactFormId, offers, t, type LocaleProps } from "./data";

const provider = "https://formsubmit.co";
type Delivery = "ready" | "sending" | "waiting" | "sent" | "error" | "unconfirmed";

async function sendProposal(form: HTMLFormElement) {
  const values = new FormData(form);
  const field = (name: string) => String(values.get(name) ?? "").trim();
  const body: Record<string, string> = {
    name: field("company"),
    email: field("email"),
    formato: field("type"),
    message: field("message"),
    _subject: "Parceria • " + field("type") + " • " + field("company"),
    _template: "table",
    _honey: field("_honey"),
  };
  if (field("budget")) body["Orçamento"] = field("budget");

  const response = await fetch(provider + "/ajax/" + contactFormId, {
    method: "POST",
    body: JSON.stringify(body),
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    credentials: "omit",
    keepalive: true,
    signal: AbortSignal.timeout(150000),
  });
  if (response.status >= 500) return "unconfirmed";
  if (!response.ok) return "error";
  const result = await response.json();
  const accepted =
    (result?.success === "true" || result?.success === true) &&
    !/activate|activation|confirm your email/i.test(result.message);
  return accepted ? "sent" : "error";
}

export function Brief({ lang }: LocaleProps) {
  const tr = t(lang);
  const [delivery, setDelivery] = useState<Delivery>("ready");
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
    setDelivery("sending");
    const timer = window.setTimeout(() => setDelivery("waiting"), 8000);
    try {
      setDelivery(await sendProposal(form));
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
          {tr("Proposta enviada", "Proposal sent")}
          <b>.</b>
        </h2>
        <p>
          {tr(
            "Obrigado pelo contato! Vou ler sua proposta e responder pelo e-mail informado.",
            "Thanks for getting in touch! I’ll review your proposal and reply to the email address you provided.",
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
      <form method="post" action={provider + "/" + contactFormId} onSubmit={submit} aria-busy={sending}>
        <input type="text" name="_honey" tabIndex={-1} autoComplete="off" hidden />
        <input type="hidden" name="_subject" value="Proposta de parceria • David William" />
        <label>
          {tr("Nome da empresa", "Company name")}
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
          {tr("Tipo de parceria", "Partnership type")}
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
            </select>
            <ChevronDown size={16} />
          </span>
        </label>
        <label>
          {tr("Orçamento (opcional)", "Budget (optional)")}
          <input disabled={sending} name="budget" maxLength={40} />
        </label>
        <label>
          {tr("Proposta", "Proposal")}
          <textarea
            disabled={sending}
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
              "Não foi possível confirmar o envio. A proposta pode ter chegado. Antes de reenviar, fale comigo pelo Instagram.",
              "Delivery could not be confirmed. Your proposal may have arrived. Please check with me on Instagram before sending it again.",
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
            "O FormSubmit encaminha sua proposta por e-mail. Uso os dados para responder ao seu contato.",
            "FormSubmit forwards your proposal by email. I use your details to respond to your inquiry.",
          )}
        </small>
      </form>
    </div>
  );
}
