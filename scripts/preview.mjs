import { spawn } from "node:child_process";
import { join } from "node:path";
import { rename, writeFile } from "node:fs/promises";
import { setTimeout as wait } from "node:timers/promises";
import { streamReader } from "./stream-state.mjs";

const [mode, ...args] = process.argv.slice(2);
const dev = mode === "dev";
const monitorOnly = mode === "live";
const directory = monitorOnly && args[0] ? args[0] : dev ? "public" : "out";
const destination = join(directory, "live-status.json");
const temporary = destination + "." + process.pid + ".tmp";

if (!monitorOnly) {
  // serve-handler opens a stream before ETag validation and leaks it on 304 responses.
  const command = dev
    ? ["node_modules/next/dist/bin/next", "dev"]
    : [
        "node_modules/serve/build/main.js",
        "out",
        "-l",
        "tcp://127.0.0.1:4173",
        "--no-clipboard",
        "--no-port-switching",
        "--no-request-logging",
        "--no-etag",
      ];
  const server = spawn(process.execPath, [...command, ...args], { stdio: "inherit" });
  server.once("exit", (code) => process.exit(code ?? 0));
  process.once("exit", () => {
    if (server.exitCode === null) server.kill();
  });
}

if (process.platform === "win32" && process.env.APPDATA) {
  const read = streamReader(process.env.APPDATA);
  let published,
    lastUpdate = 0,
    warned = false;
  for (;;) {
    try {
      const networks = await read();
      const updatedAt = Date.now();
      if (published !== networks.join() || (networks.length && updatedAt - lastUpdate >= 8000)) {
        await writeFile(temporary, JSON.stringify({ networks, updatedAt }) + "\n");
        await rename(temporary, destination);
        published = networks.join();
        lastUpdate = updatedAt;
        warned = false;
      }
    } catch {
      if (!warned) console.warn("Não foi possível atualizar live-status.json. Confira a pasta de destino.");
      warned = true;
    }
    await wait(3000);
  }
} else if (monitorOnly) {
  console.error("Execute o monitor no computador Windows que transmite as lives.");
  process.exitCode = 1;
}
