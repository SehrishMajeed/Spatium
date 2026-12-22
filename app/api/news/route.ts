import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const page = Number(request.nextUrl.searchParams.get("page") || 1);

  if (!Number.isInteger(page) || page < 1 || page > 10) {
    return NextResponse.json(
      { error: "Invalid page number" },
      { status: 400 }
    );
  }

  const key = process.env.NEWS_API_KEY;

  if (!key) {
    return NextResponse.json(
      { error: "NewsAPI is not configured" },
      { status: 503 }
    );
  }

  try {
    const response = await fetch(
      `https://newsapi.org/v2/everything?q=%22building%20design%22%20OR%20%22residential%20architecture%22%20OR%20%22interior%20design%22&language=en&pageSize=10&page=${page}`,
      {
        headers: { "X-Api-Key": key },
        cache: "no-store",
        signal: AbortSignal.timeout(8000),
        redirect: "error",
      }
    );

    const data = await response.json();

    if (!response.ok || data.status !== "ok") {
      return NextResponse.json(
        { error: "News service unavailable" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      articles: data.articles,
      totalResults: data.totalResults,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch news" },
      { status: 502 }
    );
  }
}
