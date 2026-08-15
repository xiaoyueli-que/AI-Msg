import Parser from "rss-parser";
import { getSupabase } from "./supabase";

interface FeedRow {
  id: string;
  title: string;
  url: string;
}

/** 针对特定源的采集条数上限（匹配到则每次只入库最新 N 条） */
const FEED_LIMITS: { match: RegExp; limit: number }[] = [
  { match: /arxiv\.org/, limit: 30 },
];

export interface CollectResult {
  feeds: number;
  inserted: number;
  failed: number;
  errors: string[];
}

/**
 * 采集所有启用的 RSS 源：抓取 → 解析 → 按 url 去重 → 入库。
 * 已存在的条目（url 相同）会被跳过，不会覆盖 Phase 3 的 AI 处理结果。
 */
export async function collectFeeds(): Promise<CollectResult> {
  const sb = getSupabase();
  const { data: feeds, error } = await sb.from("feeds").select("id, title, url").eq("enabled", true);
  if (error) throw new Error("读取 feeds 失败：" + error.message);

  const rows = (feeds ?? []) as FeedRow[];
  const parser: Parser = new Parser({ timeout: 20000, headers: { "User-Agent": "ai-msg-collector/1.0" } });

  let inserted = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const feed of rows) {
    try {
      const parsed = await parser.parseURL(feed.url);
      let items = parsed.items ?? [];
      if (items.length === 0) continue;

      // 应用条数上限（如 arXiv 每天论文太多，只留最新 N 篇）
      for (const rule of FEED_LIMITS) {
        if (rule.match.test(feed.url)) {
          items = items.slice(0, rule.limit);
          break;
        }
      }

      // 取该 feed 已有 url 做去重（避免重复插入、覆盖状态）
      const { data: existing } = await sb.from("items").select("url").eq("feed_id", feed.id);
      const seen = new Set((existing ?? []).map((r) => r.url));

      const toInsert: Record<string, unknown>[] = [];
      for (const item of items) {
        const url = item.link || item.guid;
        if (!url || seen.has(url)) continue;
        seen.add(url);
        toInsert.push({
          feed_id: feed.id,
          title: item.title || "无标题",
          url,
          author: item.creator || null,
          published_at: item.isoDate ? new Date(item.isoDate).toISOString() : null,
          content_html: item.contentSnippet || item.content || null,
        });
      }

      if (toInsert.length > 0) {
        const { error: insErr } = await sb.from("items").insert(toInsert);
        if (insErr) throw new Error("插入 items 失败：" + insErr.message);
        inserted += toInsert.length;
      }

      await sb.from("feeds").update({ last_fetched_at: new Date().toISOString() }).eq("id", feed.id);
    } catch (e) {
      failed++;
      const msg = feed.title + ": " + (e instanceof Error ? e.message : String(e));
      errors.push(msg);
      console.error("[collectFeeds]", msg);
    }
  }

  return { feeds: rows.length, inserted, failed, errors };
}
