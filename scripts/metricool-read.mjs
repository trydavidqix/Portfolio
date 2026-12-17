import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { connect } from "./metricool.mjs";
import { renew } from "./metricool-session.mjs";
import { dayOffset, isReport, lastCompleteDay, trackedChannels } from "../components/channel-data.ts";

const metrics = { YouTube: "YTEV02", TikTok: "TKEV02", Facebook: "FBEV49", Instagram: "IGEV05" };
const zone = "Europe/Lisbon";
const offset = new Intl.DateTimeFormat("en", { timeZone: zone, timeZoneName: "longOffset" });

// Use the offset of each endpoint, including windows crossing a clock change.
export function range(through) {
  function local(day, time) {
    const instant = new Date(day + "T" + time + "Z");
    const gmt = offset.formatToParts(instant).find((part) => part.type === "timeZoneName").value;
    return day + "T" + time + (gmt === "GMT" ? "+00:00" : gmt.slice(3));
  }
  return { from: local(dayOffset(through, -29), "00:00:00"), to: local(through, "23:59:59") };
}

export function summarize({ headers, rows }, through) {
  const columns = headers[0].columns;
  const position = (name) => {
    const index = columns.indexOf(name);
    if (index < 0 || columns.lastIndexOf(name) !== index) throw Error("Coluna ausente ou repetida");
    return index;
  };
  const date = position("evdate");
  const days = new Set(Array.from({ length: 30 }, (_, i) => dayOffset(through, -i).replaceAll("-", "")));
  for (const row of rows) {
    if (row.length !== columns.length || !days.delete(row[date])) throw Error("Período inválido");
  }
  if (days.size) throw Error("Período incompleto");

  const views = {};
  for (const channel of trackedChannels) {
    const index = position(metrics[channel]);
    // Metricool returns sparse daily series. Never turn a missing channel into zero.
    const counts = rows.map((row) => row[index]).filter((count) => count !== null);
    if (!counts.length) throw Error("Canal sem dados");
    if (
      !counts.every(
        (n) => (typeof n === "string" && /^\d+(?:\.0+)?$/.test(n)) || (Number.isSafeInteger(n) && n >= 0),
      )
    ) {
      console.error("Recusado", channel, "formato inesperado", [
        ...new Set(
          counts.map((n) =>
            String(n)
              .slice(0, 20)
              .replace(/\d+/g, "N")
              .replace(/[^N.,+-]/g, "?"),
          ),
        ),
      ]);
      throw Error("Contagem inválida");
    }
    views[channel] = counts.reduce((sum, n) => sum + Number(n), 0);
  }
  const report = { through, views };
  if (!isReport(report)) throw Error("Relatório inválido");
  return report;
}

async function readReport() {
  const through = lastCompleteDay();
  const mcp = await connect(await renew());
  const settings = await mcp.call("getBrandSettings", {});
  const matches = settings.data.filter((b) => b.label.toLowerCase() === "davidwilliamdot");
  if (matches.length !== 1 || !Number.isSafeInteger(matches[0].id)) throw Error("Marca não confirmada");
  const query = { brandId: String(matches[0].id), ...range(through) };
  const result = await mcp.call("getAnalyticsDataByMetrics", { ...query, metrics: Object.values(metrics) });
  const report = summarize(result, through);
  console.log("Relatório", JSON.stringify(report));
  writeFileSync(join(process.env.RUNNER_TEMP, "views.json"), JSON.stringify(report, null, 2) + "\n");
}

if (import.meta.main) {
  try {
    await readReport();
  } catch (error) {
    // Never print server responses, account data or OAuth credentials.
    const known =
      /^(OAuth \d{3}|MCP [\w/]+ HTTP \d{3}|Falha na leitura get\w+|Marca não confirmada|Período (incompleto|inválido)|Canal sem dados|Contagem inválida|Relatório inválido|Coluna ausente ou repetida)$/;
    console.error(
      "Recusado",
      known.test(error.message) ? error.message : "Não foi possível confirmar os quatro totais.",
    );
    process.exitCode = 1;
  }
}
