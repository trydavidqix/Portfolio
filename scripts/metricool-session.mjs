import { createHash, createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { readFileSync, writeFileSync, appendFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { exchange } from "./metricool.mjs";

// A GitHub cache is readable from forks. Only authenticated ciphertext ever leaves the runner.
export function seal(key, token) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, nonce);
  const data = Buffer.concat([cipher.update(token, "utf8"), cipher.final()]);
  return Buffer.concat([nonce, cipher.getAuthTag(), data]);
}
export function open(key, data) {
  const decipher = createDecipheriv("aes-256-gcm", key, data.subarray(0, 12));
  decipher.setAuthTag(data.subarray(12, 28));
  return Buffer.concat([decipher.update(data.subarray(28)), decipher.final()]).toString("utf8");
}

function credentials() {
  const { clientId, refreshToken, key } = JSON.parse(process.env.METRICOOL_OAUTH);
  return { clientId, refreshToken, key: Buffer.from(key, "base64url") };
}

export async function renew() {
  const { clientId, refreshToken, key } = credentials();
  const file = join(process.env.RUNNER_TEMP, "renewal.bin");
  const current = existsSync(file) ? open(key, readFileSync(file)) : refreshToken;
  const tokens = await exchange({ grant_type: "refresh_token", client_id: clientId, refresh_token: current });
  const next = tokens.refresh_token ?? current;
  if (next !== current) {
    writeFileSync(file, seal(key, next), { mode: 0o600 });
    appendFileSync(process.env.GITHUB_OUTPUT, "rotated=true\n");
  }
  return tokens.access_token;
}

if (import.meta.main) {
  if (!process.env.METRICOOL_OAUTH) throw Error("Falta a autorização de leitura");
  const id = createHash("sha256").update(credentials().key).digest("hex").slice(0, 20);
  appendFileSync(process.env.GITHUB_OUTPUT, "prefix=metricool-" + id + "-\n");
}
