import { createHash, randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { execFileSync } from "node:child_process";
import { auth, resource, scope, exchange } from "./metricool.mjs";

const repo = "trydavidqix/Portfolio";
const port = 4189;
const host = "127.0.0.1:" + port;
const base = "http://" + host;
const redirect = base + "/callback";
const random = () => randomBytes(32).toString("base64url");
const state = random(),
  verifier = random();
const challenge = createHash("sha256").update(verifier).digest("base64url");
const gh = (args, input) =>
  execFileSync("gh", [...args, "--repo", repo], {
    input,
    encoding: "utf8",
    stdio: ["pipe", "pipe", "pipe"],
    windowsHide: true,
  });
gh(["secret", "list"]);
const registration = await fetch(auth + "/register", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    client_name: "David William Media Kit",
    redirect_uris: [redirect],
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    token_endpoint_auth_method: "none",
    scope,
  }),
  signal: AbortSignal.timeout(20000),
  redirect: "error",
});
if (!registration.ok) {
  console.error("Registro recusado", registration.status);
  process.exit(1);
}
const client = await registration.json();
if (!client.client_id || (client.token_endpoint_auth_method && client.token_endpoint_auth_method !== "none"))
  throw Error("Cliente incompatível");
const params = new URLSearchParams({
  client_id: client.client_id,
  redirect_uri: redirect,
  response_type: "code",
  code_challenge: challenge,
  code_challenge_method: "S256",
  scope,
  resource,
  state,
});
let busy = false;
let complete = false;
const server = createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
  );
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  const show = (message, status = 200) => {
    res.statusCode = status;
    res.end(
      '<!doctype html><html lang="pt-BR"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Media Kit · David William</title><body style="font:1.15rem/1.5 system-ui;color:#514433;background:#f3efe9;margin:15vh auto;max-width:34rem;padding:1.5rem"><small>DAVID WILLIAM · MEDIA KIT</small><h1>Metricool</h1><p>' +
        message +
        "</p></body></html>",
    );
  };
  if (req.method !== "GET" || req.headers.host !== host) return show("Endereço inválido.", 400);
  const url = new URL(req.url, base);
  if (url.origin !== base) return show("Endereço inválido.", 400);
  if (complete) return show("Leitura autorizada e salva no GitHub. Pode fechar esta aba.");
  if (busy) return show("Conexão em andamento.");
  if (url.pathname === "/connect") {
    console.log("Abrindo consentimento");
    res.writeHead(302, { Location: auth + "/authorize?" + params });
    return res.end();
  }
  if (
    url.pathname !== "/callback" ||
    url.searchParams.get("state") !== state ||
    !url.searchParams.get("code")
  )
    return show("Autorização não concluída. <a href='/connect'>Tentar novamente</a>.", 400);
  busy = true;
  let step = "troca de código";
  try {
    const tokens = await exchange({
      grant_type: "authorization_code",
      client_id: client.client_id,
      redirect_uri: redirect,
      code_verifier: verifier,
      code: url.searchParams.get("code"),
    });
    if (!tokens.refresh_token) throw Error("Sem renovação");
    step = "guardar autorização";
    gh(
      ["secret", "set", "METRICOOL_OAUTH"],
      JSON.stringify({ clientId: client.client_id, refreshToken: tokens.refresh_token, key: random() }),
    );
    complete = true;
    console.log("Autorização salva, duração do acesso:", tokens.expires_in);
    res.writeHead(303, { Location: "/done" });
    res.end();
    setTimeout(() => server.close(), 20000);
    step = "agendamento";
    gh(["workflow", "run", "metricool.yml", "--ref", "main"]);
  } catch (error) {
    console.error(
      "Falha na etapa",
      step,
      /^(MCP |OAuth |Sem renovação|Acesso de leitura)/.test(error.message) ? error.message : "",
    );
    if (!res.writableEnded)
      show("Não foi possível concluir a autorização. <a href='/connect'>Tentar novamente</a>.", 502);
  } finally {
    busy = false;
  }
});
server.listen(port, "127.0.0.1", () => console.log("Acesse", base + "/connect"));
setTimeout(() => server.close(), 45 * 60 * 1000).unref();
