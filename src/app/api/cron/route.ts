import { NextResponse } from "next/server";
import { collectFeeds } from "@/lib/rss";
import { processPendingItems } from "@/lib/ai";

export const runtime = "nodejs";
export const maxDuration = 60;

/**
 * Vercel Cron 定时调用：先采集 RSS，再对新增条目做 AI 处理。
 * 手动触发可用 ?limit=200 处理更多存量条目。
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret) {
    const auth = req.headers.get("authorization");
    if (auth !== "Bearer " + secret) {
      return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
    }
  }

  try {
    const collect = await collectFeeds();
    const limit = Math.min(Number(new URL(req.url).searchParams.get("limit") || "20"), 200);
    const process = await processPendingItems(limit, 4);
    return NextResponse.json({ ok: true, collect, process });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    );
  }
}
