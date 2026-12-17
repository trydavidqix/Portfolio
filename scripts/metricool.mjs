export const resource = "https://ai.metricool.com/mcp";
export const auth = "https://app.metricool.com/oauth";
export const scope = "mcp:read";

export async function exchange(fields) {
  const response = await fetch(auth + "/token", {
    method: "POST",
    body: new URLSearchParams({ ...fields, resource }),
    signal: AbortSignal.timeout(25000),
    redirect: "error",
  });
  if (!response.ok) throw Error("OAuth " + response.status);
  const tokens = await response.json();
  if (!tokens.access_token || (tokens.scope && tokens.scope !== scope)) {
    throw Error("Acesso de leitura não confirmado");
  }
  return tokens;
}

export async function connect(token) {
  let seq = 0;
  let version = "2025-06-18";
  let session;
  async function rpc(method, params, notify = false) {
    const id = notify ? undefined : ++seq;
    const response = await fetch(resource, {
      method: "POST",
      headers: {
        Authorization: "Bearer " + token,
        Accept: "application/json, text/event-stream",
        "Content-Type": "application/json",
        "MCP-Protocol-Version": version,
        ...(session && { "Mcp-Session-Id": session }),
      },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
      signal: AbortSignal.timeout(45000),
      redirect: "error",
    });
    if (!response.ok) throw Error("MCP " + method + " HTTP " + response.status);
    session ??= response.headers.get("mcp-session-id");
    if (notify) return;
    let message;
    if (response.headers.get("content-type")?.includes("text/event-stream")) {
      let pending = "";
      for await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {
        pending += chunk;
        const events = pending.split(/\r?\n\r?\n/);
        pending = events.pop();
        for (const event of events) {
          const data = event
            .split(/\r?\n/)
            .filter((s) => s.startsWith("data:"))
            .map((s) => s.slice(5))
            .join("\n");
          if (data) {
            const item = JSON.parse(data);
            if (item.id === id) message = item;
          }
        }
        if (message) break;
      }
    } else {
      message = await response.json();
    }
    if (!message?.result || message.id !== id || message.result.isError) {
      throw Error("Falha na leitura " + (params.name ?? method));
    }
    return message.result;
  }
  const init = await rpc("initialize", {
    protocolVersion: version,
    capabilities: {},
    clientInfo: { name: "David William Media Kit", version: "1.0.0" },
  });
  version = init.protocolVersion;
  await rpc("notifications/initialized", {}, true);
  return {
    list: async () => (await rpc("tools/list", {})).tools,
    call: async (name, args) => {
      const result = await rpc("tools/call", { name, arguments: args });
      return result.structuredContent ?? JSON.parse(result.content[0].text);
    },
  };
}
