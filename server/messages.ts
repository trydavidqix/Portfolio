import { offers } from "../components/data.js";
import { privacyTypes, type Proposal } from "../components/proposal.js";

function escape(text: string) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

function siteAddress(owner: string) {
  return owner.replace(/(?:\+[^@]*)?@gmail\.com$/i, "+site@gmail.com");
}

function layout(lang: string, title: string, content: string, footer: string) {
  return `<!doctype html><html lang="${lang}"><body style="margin:0;background:#f3efe8">
  <div style="padding:24px 12px;color:#433729;font:16px/1.6 Arial,sans-serif">
  <div style="max-width:560px;margin:auto;background:#fffdf9;border:1px solid #d8cfc0">
  <div style="background:#483b2d;color:white;padding:18px 26px;letter-spacing:3px;font-size:13px">DAVID WILLIAM</div>
  <div style="padding:28px 26px;overflow-wrap:anywhere">
  <h1 style="font:normal 30px/1.2 Georgia,serif;margin:0 0 20px">${escape(title)}</h1>
  ${content}
  <div style="border-top:1px solid #d8cfc0;margin-top:26px;padding-top:15px;color:#715d46;font-size:12px">${footer} · davidwilliamdot.vercel.app</div>
  </div></div></div></body></html>`;
}

export function notification(d: Proposal, owner: string) {
  const local = [...offers("pt"), "Outro", privacyTypes.pt];
  const type = local[[...offers("en"), "Other", privacyTypes.en].indexOf(d.type)] ?? d.type;
  const meta = d.language === "en" ? "Site em inglês" : "Site em português";
  const subject = "David William | Site — " + d.company + " · " + type;
  const text = [d.company, type, d.email, d.budget, "", d.message, "", meta].join("\n");
  const link = "mailto:" + encodeURIComponent(d.email).replace("%40", "@");
  const html = layout("pt-BR", d.company, `
    <p><strong>${escape(type)}</strong>${d.budget ? "<br>Orçamento sugerido · " + escape(d.budget) : ""}</p>
    <a style="color:#59432e" href="${link}">${escape(d.email)}</a>
    <div style="background:#f3efe8;padding:18px;margin:22px 0">${escape(d.message).replace(/\r?\n/g, "<br>")}</div>
    <a style="display:inline-block;background:#483b2d;color:white;text-decoration:none;padding:11px 20px" href="${link}">Responder por e-mail →</a>`, meta);
  return { to: siteAddress(owner), replyTo: d.email, subject, text, html };
}

export function receipt(d: Proposal, owner: string, signature: Buffer) {
  const pt = d.language === "pt-BR";
  const title = pt ? "Obrigado pelo contato!" : "Thanks for reaching out!";
  const intro = pt ? "Recebi sua mensagem pelo site. Vou ler tudo com atenção e responder assim que puder."
    : "I received your message through my website. I’ll read it carefully and get back to you as soon as I can.";
  const note = pt ? "Se quiser acrescentar algum detalhe, é só responder a este e-mail."
    : "If you’d like to add anything, just reply to this email.";
  const sign = pt ? "Até breve," : "Talk soon,";
  const footer = pt ? "Confirmação automática" : "Automatic confirmation";
  const cid = "signature@davidwilliamdot.vercel.app";
  // Visitor-controlled text never appears in messages to external addresses.
  const text = [title, intro, note, sign + "\nDavid William", footer + " · davidwilliamdot.vercel.app"].join("\n\n");
  const html = layout(d.language, title, `<p>${intro}</p><p>${note}</p><p style="margin:26px 0 10px">${sign}</p>
    <img alt="David William" width="188" src="cid:${cid}" style="display:block;width:188px;max-width:100%;height:auto">`, footer);
  return {
    subject: title + " | David William", text, html, to: { name: "", address: d.email },
    replyTo: siteAddress(owner),
    headers: { "Auto-Submitted": "auto-replied", "X-Auto-Response-Suppress": "All" },
    attachments: [{ filename: "David-William.png", contentType: "image/png", content: signature, cid,
      contentDisposition: "inline" as const }],
  };
}
