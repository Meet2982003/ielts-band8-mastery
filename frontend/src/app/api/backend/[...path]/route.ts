import { NextRequest, NextResponse } from "next/server";

const COOKIE_NAME = "ielts_session";
const THIRTY_DAYS = 60 * 60 * 24 * 30;

function getBackendOrigin() {
  return (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080").replace(/\/+$/, "");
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

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl, {
      method,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    return NextResponse.json(
      {
        error: "Could not reach backend server. If on free hosting, it may be waking up (~45s).",
        code: "BACKEND_UNREACHABLE",
      },
      { status: 503 }
    );
  }

  const rawText = await upstream.text();
  const isJson = (upstream.headers.get("content-type") || "").includes("application/json");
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
