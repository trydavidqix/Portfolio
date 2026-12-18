import { createHash } from "node:crypto";
import { offers } from "../components/data.js";
import { messageLimit, privacyTypes, siteOrigin, type Proposal } from "../components/proposal.js";

const types = new Set([...offers("pt"), ...offers("en"), "Outro", "Other", ...Object.values(privacyTypes)]);
const limits = { company: 70, email: 120, type: 60, budget: 40, message: messageLimit, language: 5 };
const mailbox = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;

function parseProposal(body: Record<string, unknown>): Proposal | null {
  const proposal = {} as Record<keyof Proposal, string>;
  for (const key of Object.keys(limits) as (keyof Proposal)[]) {
    const raw = body[key] ?? (key === "budget" ? "" : null);
    if (typeof raw !== "string" || raw.length > limits[key]) return null;
    if (key !== "message" && /[\x00-\x1f\x7f]/.test(raw)) return null;
    proposal[key] = raw.trim();
  }
  if (!proposal.company || !proposal.message || !types.has(proposal.type)) return null;
  if (!mailbox.test(proposal.email)) return null;
  if (proposal.language !== "en" && proposal.language !== "pt-BR") return null;
  return { ...proposal, language: proposal.language };
}

type Publish = (proposal: Proposal, key: string) => Promise<unknown>;

export async function receive(request: Request, publish: Publish) {
  if (request.headers.get("origin") !== siteOrigin) return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return new Response(null, { status: 415 });
  if (Number(request.headers.get("content-length")) > 16384) return new Response(null, { status: 413 });
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object" || body._honey) return new Response(null, { status: 400 });
  const proposal = parseProposal(body);
  if (!proposal || typeof body.requestId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.requestId))
    return new Response(null, { status: 400 });

  // Preserve a retry's identity, but allow a fresh brief even when its text is identical.
  const key = createHash("sha256").update(body.requestId + JSON.stringify(proposal)).digest("hex");
  try {
    await publish(proposal, key);
    return Response.json({ queued: true }, { status: 202 });
  } catch (error) {
    console.error("Proposal persistence failed", error instanceof Error ? error.name : "unknown");
    return new Response(null, { status: 503 });
  }
}
