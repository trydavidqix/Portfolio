import { connect } from "./metricool.mjs";
import { renew } from "./metricool-session.mjs";
import { dayOffset, lastCompleteDay } from "../components/channel-data.ts";

const metrics = ["YTEV02", "TKEV02", "FBEV49", "IGEV05"];
const through = lastCompleteDay();
const from = dayOffset(through, -29) + "T00:00:00+00:00";
const to = through + "T23:59:59+00:00";

// Check the response layout without logging any account values.
const safeKeys = new Set(
  "id userId blogId brandId brand brandName name label displayName username accountName brands blogName timezone timeZone data metrics metric values result results dimensions timestamp date dateTime time day days series rows evolution youtube tiktok facebook instagram YTEV02 TKEV02 FBEV49 IGEV05 value total field fieldId key dataStudioId analytics type code columns network provider connector title content text".split(
    " ",
  ),
);
function layout(value, depth = 0) {
  if (depth > 7) return "...";
  if (Array.isArray(value)) return [value.length, layout(value[0], depth + 1)];
  if (value && typeof value === "object")
    return Object.fromEntries(
      Object.entries(value)
        .slice(0, 60)
        .map(([k, v]) => [
          safeKeys.has(k) ? k : /^\d{4}-\d\d-\d\d/.test(k) ? "iso" : "?",
          layout(v, depth + 1),
        ]),
    );
  if (value === null) return "null";
  if (metrics.includes(value)) return "metric";
  if (typeof value === "string" && /^\d{4}-\d\d-\d\d/.test(value)) return "iso";
  if (typeof value === "string" && value.toLowerCase() === "davidwilliamdot") return "match";
  return typeof value;
}
function findBrand(value) {
  if (!value || typeof value !== "object") return;
  if (Object.values(value).some((v) => typeof v === "string" && v.toLowerCase() === "davidwilliamdot")) {
    const id = value.brandId ?? value.blogId ?? value.id;
    if (id) return id;
  }
  return Object.values(value).map(findBrand).find(Boolean);
}
try {
  const mcp = await connect(await renew());
  const settings = await mcp.call("getBrandSettings", {});
  console.log("Formato das marcas", JSON.stringify(layout(settings)).slice(0, 1500));
  const brand = findBrand(settings);
  if (!brand) throw Error("Marca não confirmada");
  const report = await mcp.call("getAnalyticsDataByMetrics", { brandId: String(brand), from, to, metrics });
  console.log("Formato dos dados", JSON.stringify(layout(report)).slice(0, 2400));
} catch (error) {
  console.error(
    /^(MCP |OAuth |Falha na leitura |Marca não confirmada)/.test(error.message) ? error.message : error.name,
  );
  process.exitCode = 1;
}
