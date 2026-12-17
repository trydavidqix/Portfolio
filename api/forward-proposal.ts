import { handleCallback } from "@vercel/queue";
import type { Proposal } from "../components/proposal.js";
import { deliver } from "../server/proposals.js";

export const POST = handleCallback<Proposal>(
  async (proposal, { messageId, deliveryCount }) => {
    await deliver(proposal);
    console.info("FormSubmit accepted proposal", messageId, deliveryCount);
  },
  {
    retry: (_, { messageId, deliveryCount }) => {
      console.warn("Proposal delivery unconfirmed", messageId, deliveryCount);
      return { afterSeconds: Math.min(3600, 60 * 2 ** (deliveryCount - 1)) };
    },
  },
);
