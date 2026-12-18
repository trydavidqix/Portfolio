import { put } from "@vercel/blob";
import { send } from "@vercel/queue";
import { receive } from "../server/proposals.js";

export function POST(request: Request) {
  return receive(request, async (proposal, idempotencyKey) => {
    const pathname = "proposals/" + idempotencyKey + ".json";
    await put(pathname, JSON.stringify({ ...proposal, received: new Date().toISOString() }), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      ttlDays: 30,
    });
    // The queue contains a reference only. The full message remains in private storage.
    await send("site-contacts", { pathname }, { idempotencyKey, retentionSeconds: 86400 });
  });
}
