import { expect, test } from "@playwright/test";
import { deliver, receive } from "../server/proposals";
import type { Proposal } from "../components/proposal";

const origin = "https://davidwilliamdot.vercel.app";
const data = {
  company: "Estúdio Sol", type: "Unboxing", email: "studio@example.org",
  budget: "500 €", message: "Primeira linha\nSegunda linha",
};

function request(fields = {}, from = origin) {
  return new Request(origin + "/api/proposals/", {
    method: "POST",
    headers: { origin: from, "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, ...fields }),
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
  expect(saved.size).toBe(2);
  const failed = await receive(request(), async () => { throw Error("offline"); });
  expect(failed.status).toBe(503);
});

test("rejects foreign origins, bots, forged subjects and invalid fields before publishing", async () => {
  let published = 0;
  const track = async () => ++published;
  expect((await receive(request({}, "https://example.org"), track)).status).toBe(403);
  for (const fields of [
    { type: "invalid" }, { company: "X\nBcc: other@example.org" }, { email: "x@domain,x@example.org" },
    { message: " " }, { message: "a".repeat(601) }, { _honey: "bot" },
  ]) expect((await receive(request(fields), track)).status).toBe(400);
  expect(published).toBe(0);
});

test("uses a fixed destination and treats uncertain responses as retryable", async () => {
  await deliver(data, async (url, init) => {
    expect(String(url)).toMatch(/^https:\/\/formsubmit\.co\/ajax\/[a-f0-9]{32}$/);
    expect(new Headers(init?.headers).get("Referer")).toBe(origin + "/");
    const body = JSON.parse(String(init?.body));
    expect(body).toMatchObject({
      _url: origin + "/", _subject: "Parceria • Unboxing • Estúdio Sol", email: data.email,
      message: data.message, Orçamento: "500 €",
    });
    expect(body).not.toHaveProperty("_cc");
    return Response.json({ success: "true" });
  });
  for (const response of [
    new Response(null, { status: 524 }), new Response("Not JSON"), Response.json({ success: false }),
    Response.json({ success: true, message: "Activate your form" }),
  ]) await expect(deliver(data, async () => response)).rejects.toThrow("did not confirm");
});
