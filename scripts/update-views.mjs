import { readFile, rename, writeFile, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { isReport, lastCompleteDay, trackedChannels } from "../components/channel-data.ts";

const [through, ...values] = process.argv.slice(2);
if (values.length !== trackedChannels.length || !values.every((v) => /^\d+$/.test(v))) {
  throw Error(
    "Uso: npm run views -- AAAA-MM-DD YouTube TikTok Facebook Instagram. Use totais inteiros dos 30 dias.",
  );
}
const views = Object.fromEntries(trackedChannels.map((c, i) => [c, Number(values[i])]));
const report = { through, views };
if (!isReport(report) || through !== lastCompleteDay()) {
  throw Error("Informe o último dia completo em Lisboa e os quatro totais verificados.");
}

const content = JSON.stringify(report, null, 2) + "\n";
const targets = ["public/channel-views.json"];
if (existsSync("out/index.html")) targets.push("out/channel-views.json");

for (const path of targets) {
  if (!existsSync(path)) continue;
  const current = JSON.parse(await readFile(path, "utf8"));
  if (isReport(current) && current.through > through) throw Error("Já existe uma leitura mais recente.");
}
for (const path of targets) {
  const tmp = path + "." + process.pid + ".tmp";
  try {
    await writeFile(tmp, content);
    await rename(tmp, path);
  } finally {
    await rm(tmp, { force: true });
  }
  if ((await readFile(path, "utf8")) !== content) throw Error("Erro ao verificar " + path);
}
console.log("Relatório atualizado até", through, views);
