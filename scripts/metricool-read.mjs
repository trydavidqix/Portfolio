import { connect } from "./metricool.mjs";
import { renew } from "./metricool-session.mjs";
import { dayOffset, lastCompleteDay } from "../components/channel-data.ts";

const metrics = ["YTEV02", "TKEV02", "FBEV49", "IGEV05"];
const through = lastCompleteDay();
const from = dayOffset(through, -29) + "T00:00:00+00:00";
const to = through + "T23:59:59+00:00";

try {
  const mcp = await connect(await renew());
  const settings = await mcp.call("getBrandSettings", {});
  const brand = settings.data.find((x) => x.label.toLowerCase() === "davidwilliamdot");
  if (!brand) throw Error("Marca não confirmada");
  const report = await mcp.call("getAnalyticsDataByMetrics", {
    brandId: String(brand.id),
    from,
    to,
    metrics,
  });
  const key = Object.keys(report).find(
    (k) => /^[a-zA-Z]{2,30}$/.test(k) && Array.isArray(report[k]) && report[k][0]?.columns,
  );
  const columns = report[key][0].columns;
  console.log(
    "Formato do período",
    from,
    to,
    key,
    columns.map((k) => (/^[A-Za-z0-9_]{2,26}$/.test(k) ? k : "?")),
  );
  for (const [index, col] of columns.entries()) {
    const data = report.rows.map((r) => r[index]);
    if (metrics.includes(col)) {
      const sum = data.reduce((a, b) => a + (Number(b) || 0), 0);
      console.log(
        "Verifica",
        col,
        "presentes",
        data.filter((x) => x != null).length,
        "zeros",
        data.filter((x) => x === 0).length,
        "tipo",
        typeof data.find((x) => x != null),
        "total",
        sum,
      );
    } else {
      console.log(
        "Formato das datas",
        data.length,
        new Set(data).size,
        typeof data[0],
        String(data.at(0))
          .replace(/[^\dZ:+T.\- ]/g, "?")
          .slice(0, 32),
        String(data.at(-1))
          .replace(/[^\dZ:+T.\- ]/g, "?")
          .slice(0, 32),
      );
    }
  }
} catch (error) {
  console.error(
    /^(MCP |OAuth |Falha na leitura |Marca não confirmada)/.test(error.message) ? error.message : error.name,
  );
  process.exitCode = 1;
}
