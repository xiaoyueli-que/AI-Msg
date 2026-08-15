import { NextResponse } from "next/server";
import { collectFeeds } from "@/lib/rss";

export const runtime = "nodejs";

/**
 * Vercel Cron 定时调用的采集入口。
 * 如果设置了 CRON_SECRET，Vercel 会自动带上 Authorization: Bearer <CRON_SECRET>，
 * 这里校验它，防止外部随意触发。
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
    const result = await collectFeeds();
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : String(e) },
      { status: 500 },
    );
  }
}
