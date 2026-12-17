import { readFileSync } from "node:fs";
import { join } from "node:path";
import { isReport, lastCompleteDay, trackedChannels } from "../components/channel-data.ts";

const branch = "channel-data";
const url = "https://api.github.com/repos/trydavidqix/Portfolio/contents/channel-views.json";
const headers = { Accept: "application/vnd.github+json", Authorization: "Bearer " + process.env.GH_TOKEN };

export function publicData(report) {
  if (!isReport(report) || report.through !== lastCompleteDay())
    throw Error("Relatório incompleto ou fora do período");
  const views = Object.fromEntries(trackedChannels.map((c) => [c, report.views[c]]));
  return JSON.stringify({ through: report.through, views }, null, 2) + "\n";
}

async function publish() {
  const local = JSON.parse(readFileSync(join(process.env.RUNNER_TEMP, "views.json"), "utf8"));
  const body = publicData(local);
  const old = await fetch(url + "?ref=" + branch, {
    headers,
    signal: AbortSignal.timeout(20000),
    redirect: "error",
  });
  if (!old.ok) throw Error("Leitura do relatório anterior falhou: " + old.status);
  const { sha, content } = await old.json();
  const previous = Buffer.from(content, "base64").toString("utf8");
  if (previous === body) return console.log("Sem alterações.");
  const current = JSON.parse(previous);
  if (!isReport(current) || current.through > local.through)
    throw Error("Revise a versão pública antes de atualizar.");
  const update = await fetch(url, {
    method: "PUT",
    headers: { ...headers, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(20000),
    redirect: "error",
    body: JSON.stringify({
      branch,
      sha,
      content: Buffer.from(body).toString("base64"),
      message: "Atualiza as visualizações até " + local.through,
    }),
  });
  if (!update.ok) throw Error("Falha na atualização: " + update.status);
  console.log("Atualizado até", local.through);
}
if (import.meta.main) await publish();
