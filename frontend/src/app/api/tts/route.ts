import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const rawWord = req.nextUrl.searchParams.get("word") || "";
  const word = rawWord.trim().slice(0, 60);
  const langParam = req.nextUrl.searchParams.get("lang");
  const lang = langParam === "en-US" ? "en-US" : "en-GB";

  if (!word) {
    return NextResponse.json({ error: "Missing word" }, { status: 400 });
  }

  const upstream = `https://translate.googleapis.com/translate_tts?ie=UTF-8&tl=${lang}&client=gtx&q=${encodeURIComponent(
    word
  )}`;

  try {
    const res = await fetch(upstream, {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
      // Do NOT send Referer — Google TTS returns 404 when a Referer is present
      referrerPolicy: "no-referrer",
      cache: "force-cache",
    });

    if (!res.ok) {
      return NextResponse.json({ error: "TTS unavailable" }, { status: 502 });
    }

    const buffer = await res.arrayBuffer();
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        "Accept-Ranges": "bytes",
      },
    });
  } catch {
    return NextResponse.json({ error: "TTS fetch failed" }, { status: 502 });
  }
}
