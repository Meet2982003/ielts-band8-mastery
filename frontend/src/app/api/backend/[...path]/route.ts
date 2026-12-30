import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "ielts_session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;
const GATEWAY_STATUSES = new Set([502, 503, 504]);

function getBackendOrigin() {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "");
}

function wakingResponse(detail?: string) {
  return NextResponse.json(
    {
      error:
        detail ||
        "Our free-tier server is waking up or restarting. Please wait 30–60 seconds and try again.",
      code: "BACKEND_WAKING",
    },
    { status: 503 }
  );
}

async function fetchUpstream(
  targetUrl: string,
  method: string,
  headers: Headers,
  body: string | undefined,
  timeoutMs = 25000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(targetUrl, {
      method,
      headers,
      body,
      cache: "no-store",
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function proxy(request: NextRequest, context: { params: Promise<{ path: string[] }> }) {
  const { path } = await context.params;
  const subPath = path.join("/");
  const normalizedPath = subPath.startsWith("api/") ? `/${subPath}` : `/api/${subPath}`;
  const targetUrl = `${getBackendOrigin()}${normalizedPath}${request.nextUrl.search}`;

  const token = request.cookies.get(COOKIE_NAME)?.value;
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("Content-Type", contentType);
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const method = request.method.toUpperCase();
  const hasBody = method !== "GET" && method !== "HEAD" && method !== "DELETE";
  const body = hasBody ? await request.text() : undefined;

  const isPing = normalizedPath === "/api/ping";
  const timeoutMs = isPing ? 10000 : 25000;

  let upstream: Response;
  try {
    upstream = await fetchUpstream(targetUrl, method, headers, body, timeoutMs);
    // One automatic retry on idempotent GET (except /api/ping polls) if backend just started waking
    if (method === "GET" && !isPing && GATEWAY_STATUSES.has(upstream.status)) {
      await new Promise((r) => setTimeout(r, 2000));
      upstream = await fetchUpstream(targetUrl, method, headers, body, timeoutMs);
    }
  } catch {
    return wakingResponse();
  }

  const upstreamType = (upstream.headers.get("content-type") || "").toLowerCase();
  const isJson = upstreamType.includes("application/json");

  // Never leak raw Cloudflare/Render HTML 502/503/504 pages back to the UI
  if (GATEWAY_STATUSES.has(upstream.status) && !isJson) {
    return wakingResponse(
      "The backend service is temporarily unavailable (Render 502/restarting). Please wait a minute and try again."
    );
  }

  const rawText = await upstream.text();
  const isSecure =
    request.nextUrl.protocol === "https:" ||
    request.headers.get("x-forwarded-proto") === "https";

  if (normalizedPath === "/api/auth/logout") {
    const res = new NextResponse(rawText || JSON.stringify({ loggedOut: true }), {
      status: upstream.status,
      headers: { "Content-Type": "application/json" },
    });
    res.cookies.set(COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge: 0,
    });
    return res;
  }

  if (
    isJson &&
    upstream.ok &&
    (normalizedPath === "/api/auth/login" || normalizedPath === "/api/auth/register")
  ) {
    try {
      const parsed = JSON.parse(rawText) as { token?: string; user?: unknown };
      const sessionToken = parsed.token;
      const safeBody = { user: parsed.user };
      const res = NextResponse.json(safeBody, { status: upstream.status });
      if (sessionToken) {
        res.cookies.set(COOKIE_NAME, sessionToken, {
          httpOnly: true,
          sameSite: "lax",
          secure: isSecure,
          path: "/",
          maxAge: THIRTY_DAYS,
        });
      }
      return res;
    } catch {
      // fall through
    }
  }

  if (!isJson && upstream.status >= 500) {
    return wakingResponse();
  }

  const res = new NextResponse(rawText, {
    status: upstream.status,
    headers: {
      "Content-Type": upstream.headers.get("content-type") || "application/json",
    },
  });

  if (upstream.status === 401 && normalizedPath === "/api/auth/me" && token) {
    res.cookies.set(COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: isSecure,
      path: "/",
      maxAge: 0,
    });
  }

  return res;
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
