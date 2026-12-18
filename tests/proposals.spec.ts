import { expect, test } from "@playwright/test";
import { notification, receipt } from "../server/messages";
import { receive } from "../server/proposals";
import type { Proposal } from "../components/proposal";

const origin = "https://davidwilliamdot.vercel.app";
const id = crypto.randomUUID();
const data: Proposal = {
  language: "pt-BR",
  company: "Estúdio Sol", type: "Unboxing", email: "studio@example.org",
  budget: "500 €", message: "Primeira linha\nSegunda linha",
};

function request(fields = {}, from = origin) {
  return new Request(origin + "/api/proposals/", {
    method: "POST",
    headers: { origin: from, "Content-Type": "application/json" },
    body: JSON.stringify({ requestId: id, ...data, ...fields }),
  });
}

test("only acknowledges persisted proposals and deduplicates normalized requests", async () => {
  const saved = new Map<string, Proposal>();
  const publish = async (proposal: Proposal, key: string) => saved.set(key, proposal);
  const response = await receive(request({ _cc: "other@example.org", _subject: "fake" }), publish);
  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({ queued: true });
  await receive(request({ company: data.company + " " }), publish);
  expect([...saved.values()]).toEqual([data]);
  await receive(request({ message: "Nova proposta" }), publish);
  await receive(request({ requestId: crypto.randomUUID() }), publish);
  expect(saved.size).toBe(3);
  const failed = await receive(request(), async () => { throw Error("offline"); });
  expect(failed.status).toBe(503);
});

test("rejects foreign origins, bots, forged subjects and invalid fields before publishing", async () => {
  let published = 0;
  const track = async () => ++published;
  expect((await receive(request({}, "https://example.org"), track)).status).toBe(403);
  for (const fields of [
    { type: "invalid" }, { company: "X\nBcc: other@example.org" }, { email: "x@domain,x@example.org" },
    { message: " " }, { message: "a".repeat(2001) }, { _honey: "bot" },
  ]) expect((await receive(request(fields), track)).status).toBe(400);
  expect(published).toBe(0);
});

test("internal notification is escaped and replies go to the visitor", () => {
  const d = { ...data, company: "Sol <teste>", message: "<a>\n&" };
  const msg = notification(d, "owner@gmail.com");
  expect(msg.to).toBe("owner+site@gmail.com");
  expect(msg.replyTo).toBe(d.email);
  expect(msg.html).toContain("&lt;a&gt;<br>&amp;");
  expect(msg.html).not.toContain("<teste>");
  expect(msg.html).toContain("500 €");
  expect(msg.subject).toContain("Sol <teste> · Unboxing");
});

test("signed replies match the page language and never quote arbitrary input", () => {
  for (const language of ["pt-BR", "en"] as const) {
    const msg = receipt({ ...data, language }, "owner@gmail.com", Buffer.from("signature"));
    expect(msg.to.address).toBe(data.email);
    expect(msg.subject).toContain(language === "en" ? "Thanks" : "Obrigado");
    expect(msg.replyTo).toBe("owner+site@gmail.com");
    expect(msg.html).toContain("cid:" + msg.attachments[0].cid);
    expect(msg.html).not.toContain(data.company);
    expect(msg.text).not.toContain(data.message);
  }
});

test("privacy links open the right contact reason in both languages", async ({ page }) => {
  for (const prefix of ["/", "/pt/"]) {
    await page.goto(prefix + "privacy/");
    await page.locator(".privacy .actions a").first().click();
    await expect(page.locator("select")).toHaveValue(prefix === "/" ? "Privacy request" : "Solicitação de privacidade");
    await expect(page.locator("form small a")).toHaveAttribute("href", prefix + "privacy/");
  }
});
