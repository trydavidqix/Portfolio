import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { summarize, range } from "../scripts/metricool-read.mjs";
import { seal, open } from "../scripts/metricool-session.mjs";
import { publicData } from "../scripts/metricool-publish.mjs";
import { dayOffset, lastCompleteDay } from "../components/channel-data.ts";

const through = lastCompleteDay();
const sample = () => ({
  headers: [{ columns: ["TKEV02", "evdate", "IGEV05", "FBEV49", "YTEV02"] }],
  rows: Array.from({ length: 30 }, (_, i) => [
    i % 2 ? "5.00" : null,
    dayOffset(through, -i).replaceAll("-", ""),
    "0",
    i,
    "2",
  ]),
});

test("rolls 30 days through both Lisbon clock changes", () => {
  assert.deepEqual(range("2026-04-04"), {
    from: "2026-03-06T00:00:00+00:00",
    to: "2026-04-04T23:59:59+01:00",
  });
  assert.deepEqual(range("2026-11-03"), {
    from: "2026-10-05T00:00:00+01:00",
    to: "2026-11-03T23:59:59+00:00",
  });
});

test("uses field IDs, sparse counts and all dates regardless of order", () => {
  const report = summarize(sample(), through);
  assert.deepEqual(report, { through, views: { YouTube: 60, TikTok: 75, Facebook: 435, Instagram: 0 } });
  const safe = publicData({ ...report, details: "hidden", views: { ...report.views, private: 123 } });
  assert.deepEqual(JSON.parse(safe), report);
  assert.throws(() => publicData({ ...report, through: dayOffset(through, -1) }));
});

test("rejects incomplete or ambiguous windows instead of publishing bogus counts", () => {
  for (const change of [
    (x) => x.rows.pop(),
    (x) => (x.rows[1] = x.rows[0]),
    (x) => x.rows.forEach((r) => (r[0] = null)),
    (x) => (x.headers[0].columns[0] = "YTEV02"),
    (x) => (x.rows[2][4] = "1.3K"),
    (x) => (x.rows[1][2] = -1),
    (x) => (x.rows[0][4] = undefined),
    (x) => (x.rows[1][4] = "999999999999999999"),
  ]) {
    const data = sample();
    change(data);
    assert.throws(() => summarize(data, through));
  }
});

test("encrypted session rotation rejects tampering and wrong keys", () => {
  const key = randomBytes(32);
  const token = randomBytes(32).toString("base64url");
  const encrypted = seal(key, token);
  assert.equal(encrypted.includes(token), false);
  assert.notDeepEqual(encrypted, seal(key, token));
  assert.equal(open(key, encrypted), token);
  assert.throws(() => open(randomBytes(32), encrypted));
  encrypted[28] ^= 1;
  assert.throws(() => open(key, encrypted));
});
