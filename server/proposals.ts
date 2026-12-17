import { createHash } from "node:crypto";
import { formSubmitUrl, offers } from "../components/data.js";
import { acceptedByProvider, mailFields, type Proposal } from "../components/proposal.js";

const origin = "https://davidwilliamdot.vercel.app";
const types = new Set([...offers("pt"), ...offers("en"), "Outro", "Other"]);
const limits = { company: 70, email: 120, type: 60, budget: 40, message: 600 };

function parseProposal(body: unknown): Proposal | null {
  if (!body || typeof body !== "object" || ("_honey" in body && body._honey !== "")) return null;
  const proposal = {} as Proposal;
  for (const key of Object.keys(limits) as (keyof Proposal)[]) {
    const raw = (body as Record<string, unknown>)[key] ?? (key === "budget" ? "" : null);
    if (typeof raw !== "string" || raw.length > limits[key]) return null;
    if (key !== "message" && /[\r\n\0]/.test(raw)) return null;
    proposal[key] = raw.trim();
  }
  if (!proposal.company || !proposal.message || !types.has(proposal.type)) return null;
  if (!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(proposal.email)) return null;
  return proposal;
}

type Publish = (proposal: Proposal, key: string) => Promise<unknown>;

export async function receive(request: Request, publish: Publish) {
  if (request.headers.get("origin") !== origin) return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
    return new Response(null, { status: 415 });
  if (Number(request.headers.get("content-length")) > 8192) return new Response(null, { status: 413 });
  const proposal = parseProposal(await request.json().catch(() => null));
  if (!proposal) return new Response(null, { status: 400 });

  // Only the validated fields participate in deduplication. Never log the submission.
  const key = createHash("sha256").update(JSON.stringify(proposal)).digest("hex");
  try {
    await publish(proposal, key);
    return Response.json({ queued: true }, { status: 202 });
  } catch {
    console.error("Could not enqueue portfolio proposal");
    return new Response(null, { status: 503 });
  }
}

export async function deliver(proposal: Proposal, post = fetch) {
  const response = await post(formSubmitUrl, {
    method: "POST",
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Origin: origin,
      Referer: origin + "/",
    },
    body: JSON.stringify({ ...mailFields(proposal), _url: origin + "/" }),
    signal: AbortSignal.timeout(190000),
    redirect: "error",
  });
  if (!response.ok || !acceptedByProvider(await response.json().catch(() => null)))
    throw new Error("FormSubmit did not confirm delivery (" + response.status + ")");
}
