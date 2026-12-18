import { get } from "@vercel/blob";
import { handleCallback } from "@vercel/queue";
import nodemailer from "nodemailer";
import { readFile } from "node:fs/promises";
import type { Proposal } from "../components/proposal.js";
import { notification, receipt } from "./messages.js";

export function mailWorker(kind: "inbox" | "receipt") {
  return handleCallback<{ pathname: string }>(
    async ({ pathname }, { messageId, deliveryCount }) => {
      const owner = process.env.CONTACT_TO?.trim();
      const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "");
      if (!owner || !pass) throw Error("Missing mail configuration");
      if (!/^proposals\/[0-9a-f]{64}\.json$/.test(pathname)) throw Error("Invalid reference");
      const copy = await get(pathname, { access: "private", useCache: false });
      if (!copy || copy.statusCode !== 200) throw Error("Missing proposal");
      const data: Proposal = await new Response(copy.stream).json();
      const mail = kind === "inbox"
        ? notification(data, owner)
        : receipt(data, owner, await readFile(process.cwd() + "/server/signature.png"));
      const smtp = nodemailer.createTransport({
        service: "gmail", auth: { user: owner, pass },
        connectionTimeout: 8000, greetingTimeout: 8000, socketTimeout: 15000,
      });
      const result = await smtp.sendMail({
        ...mail, from: { name: "David William", address: owner },
        messageId: "<" + kind + "." + messageId + "@davidwilliamdot.vercel.app>",
        disableFileAccess: true, disableUrlAccess: true,
      });
      if (!result.accepted.length) throw Error("Recipient rejected");
      console.info("Gmail accepted", kind, messageId, deliveryCount);
    },
    { retry: (error, { messageId, deliveryCount }) => {
      const code = error && typeof error === "object" && "code" in error ? error.code : "delivery";
      console.warn("Mail pending", kind, messageId, deliveryCount, code);
      return { afterSeconds: Math.min(3600, 60 * 2 ** (deliveryCount - 1)) };
    } },
  );
}
