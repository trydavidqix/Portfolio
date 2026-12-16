import { createReadStream } from "node:fs";
import { readdir, stat } from "node:fs/promises";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

// OBS and Aitum can open two outputs for one platform. Track connections by output name.
function platform(output, host) {
  if (/\bkick\b/i.test(output) || /(^|\.)kick\.com$/.test(host)) return "Kick";
  if (/\binstagram\b/i.test(output) || /(^|\.)instagram\.com$/.test(host)) return "Instagram";
  if (/\byoutube\b/i.test(output) || /(^|\.)youtube\.com$/.test(host)) return "YouTube";
  if (/\btiktok\b/i.test(output) || /(^|\.)(tiktok|ttlivecdn)\.com$/.test(host)) return "TikTok";
  if (/\bfacebook\b/i.test(output) || /(^|\.)(facebook\.com|fbcdn\.net)$/.test(host)) return "Facebook";
  if (
    /\btwitch\b/i.test(output) ||
    /(^|\.)(twitch\.tv|ingest\.global-contribute\.live-video\.net)$/.test(host)
  )
    return "Twitch";
}

export function obsEvent(outputs, line) {
  const stream = line.match(/\[rtmp stream: '([^']+)'\] (.*)/i);
  if (stream) {
    const [, name, event] = stream;
    const connected = event.match(/^Connection to rtmps?:\/\/([\w.-]+).* successful\s*$/i);
    if (connected) {
      const network = platform(name, connected[1].toLowerCase());
      if (network) outputs.set(name, network);
    } else if (/^Connecting to|failed|stopped|disconnected|connection lost|socket error/i.test(event)) {
      outputs.delete(name);
    }
    return;
  }
  const stopped = line.match(/Output '([^']+)': (?:stopping|reconnecting|Total frames output)/i);
  if (stopped) outputs.delete(stopped[1]);
  if (line.includes("==== Streaming Stop")) {
    outputs.delete("adv_stream");
    outputs.delete("simple_stream");
  }
  if (line.includes("==== Shutting down")) outputs.clear();
}

export function tiktokEvent(outputs, line) {
  if (
    /\b(?:NotifyStreamStopped|OnStreamStop+ed|OnStartStreamFailed)\b|onPublisherStateChanged\w*, state\s*[:=]\s*[34]\b/i.test(
      line,
    )
  ) {
    outputs.delete("studio");
  } else if (/\bOnStartStreamSuccess\b|onPublisherStateChanged\w*, state\s*[:=]\s*2\b/i.test(line)) {
    outputs.set("studio", "TikTok");
  }
}

// Check the local encoder process, so a crash cannot leave a previous session on air.
// Only query OBS once per active session. LIVE Studio provides its process ID in its log.
const run = promisify(execFile);
async function obsPid(start) {
  const { stdout } = await run(
    "powershell.exe",
    [
      "-NoProfile",
      "-NonInteractive",
      "-Command",
      "Get-Process -Name 'obs*' | Where-Object { $_.ProcessName -in 'obs64','obs32' } | ForEach-Object { Write-Output ($_.Id.ToString() + ' ' + ([DateTimeOffset]$_.StartTime).ToUnixTimeMilliseconds()) }",
    ],
    { windowsHide: true, timeout: 5000 },
  );
  for (const line of stdout.trim().split(/\r?\n/)) {
    const [pid, time] = line.split(" ").map(Number);
    if (Math.abs(time - start) < 120000) return pid;
  }
}

function isRunning(pid) {
  if (!Number.isSafeInteger(pid) || pid <= 0) return false;
  try {
    process.kill(pid, 0); // Existence check only, no signal is sent.
    return true;
  } catch {
    return false;
  }
}

// Read just the new bytes of the latest session. No log text is written to the site.
export function logReader(directory, pattern, event) {
  const outputs = new Map();
  let file,
    birth,
    pid,
    offset = 0;
  return async () => {
    // LIVE Studio prefixes log names with the app version. Sort by session date instead.
    const name = (await readdir(directory))
      .filter((s) => pattern.test(s))
      .sort((a, b) => a.slice(a.search(/\d{4}-\d\d-/)).localeCompare(b.slice(b.search(/\d{4}-\d\d-/))))
      .at(-1);
    if (!name) return [];
    const path = join(directory, name);
    const info = await stat(path);
    if (path !== file || birth !== info.birthtimeMs || info.size < offset) {
      file = path;
      birth = info.birthtimeMs;
      pid = undefined;
      offset = 0;
      outputs.clear();
    }
    if (offset < info.size) {
      const input = createReadStream(path, { start: offset, end: info.size - 1 });
      for await (const line of createInterface({ input, crlfDelay: Infinity })) {
        if (event === tiktokEvent && !pid) pid = Number(line.match(/^\[pid\[(\d+)\]/)?.[1]);
        event(outputs, line);
      }
      offset = info.size;
    }
    if (!outputs.size) return [];
    if (event === obsEvent && !pid) pid = await obsPid(birth);
    if (!isRunning(pid)) {
      outputs.clear();
      return [];
    }
    return [...outputs.values()];
  };
}

export function streamReader(appData) {
  const obs = logReader(
    join(appData, "obs-studio", "logs"),
    /^\d{4}-\d\d-\d\d \d\d-\d\d-\d\d\.txt$/,
    obsEvent,
  );
  const studio = logReader(
    join(appData, "TikTok LIVE Studio", "logs"),
    /\d{4}-\d\d-\d\d_\d\d_\d\d_\d\d-server_sdkv2\.txt$/,
    tiktokEvent,
  );
  return async () => {
    const results = await Promise.allSettled([obs(), studio()]);
    return [...new Set(results.flatMap((r) => (r.status === "fulfilled" ? r.value : [])))].sort();
  };
}
