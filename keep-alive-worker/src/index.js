const DEFAULT_PING_URL = "https://ielts-mastery-backend.onrender.com/api/ping";

async function pingBackend(env) {
  const url = (env && env.PING_URL) || DEFAULT_PING_URL;
  const startedAt = Date.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      headers: {
        "User-Agent": "ielts-keep-alive-worker/1.0",
        Accept: "application/json",
      },
      cf: { cacheTtl: 0, cacheEverything: false },
    });
    const text = await res.text();
    const durationMs = Date.now() - startedAt;
    console.log(`[keep-alive] ${res.status} in ${durationMs}ms — ${text.slice(0, 160)}`);
    return {
      ok: res.ok,
      status: res.status,
      durationMs,
      target: url,
      checkedAt: new Date().toISOString(),
    };
  } catch (err) {
    const durationMs = Date.now() - startedAt;
    const error = err && err.message ? err.message : String(err);
    console.error(`[keep-alive] ERROR in ${durationMs}ms — ${error}`);
    return {
      ok: false,
      status: 0,
      durationMs,
      target: url,
      error,
      checkedAt: new Date().toISOString(),
    };
  }
}

export default {
  // Triggered automatically every 10 minutes by Cloudflare Cron Triggers
  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(pingBackend(env));
  },

  // Visiting the worker URL in a browser runs a live manual check
  async fetch(_request, env) {
    const result = await pingBackend(env);
    return new Response(JSON.stringify(result, null, 2), {
      status: result.ok ? 200 : 502,
      headers: { "Content-Type": "application/json; charset=utf-8" },
    });
  },
};
