import { send } from "@vercel/queue";
import { receive } from "../server/proposals.js";

export function POST(request: Request) {
  return receive(request, (proposal, idempotencyKey) =>
    send("portfolio-proposals", proposal, { idempotencyKey, retentionSeconds: 86400 }),
  );
}
