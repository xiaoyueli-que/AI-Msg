import type { Metadata } from "next";
import { getSupabase } from "@/lib/supabase";

export const metadata: Metadata = { title: "资讯" };
export const dynamic = "force-dynamic";

interface NewsItem {
  id: string;
  feed_id: string;
  title: string;
  url: string;
  published_at: string | null;
  summary_ai: string | null;
  translated_title: string | null;
  tags_ai: string[] | null;
  category_ai: string | null;
  content_html: string | null;
}

function fmt(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" }).format(d);
}

function truncate(s: string | null, n: number): string {
  if (!s) return "";
  const t = s.replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n) + "…" : t;
}

export default async function NewsPage() {
  let items: NewsItem[] = [];
  let feedMap = new Map<string, string>();
  let error: string | null = null;

  try {
    const sb = getSupabase();
    const { data: itemsData, error: itemErr } = await sb
      .from("items")
      .select("id, feed_id, title, url, published_at, summary_ai, translated_title, tags_ai, category_ai, content_html")
      .not("summary_ai", "is", null)
      .order("published_at", { ascending: false, nullsFirst: false })
      .limit(100);
    if (itemErr) throw new Error(itemErr.message);
    items = (itemsData ?? []) as unknown as NewsItem[];

    const { data: feedsData, error: feedErr } = await sb.from("feeds").select("id, title");
    if (feedErr) throw new Error(feedErr.message);
    for (const f of feedsData ?? []) {
      feedMap.set(f.id, f.title);
    }
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-900">资讯</h1>
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-800">
          <p className="font-medium">数据源尚未配置</p>
          <p className="mt-1">{error}</p>
          <p className="mt-2 text-amber-700">
            请先创建 Supabase 项目、执行 supabase/schema.sql，并设置环境变量 SUPABASE_URL 与 SUPABASE_SERVICE_ROLE_KEY。
          </p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">资讯</h1>
      <p className="mt-2 text-sm text-slate-500">
        来自 RSS 源的自动采集，AI 生成中文摘要与标签，每天更新。以下为最近 {items.length} 条已翻译资讯。
      </p>
      {items.length === 0 ? (
        <p className="mt-8 text-sm text-slate-500">还没有采集到内容。运行一次采集（触发 /api/cron）后再来看。</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((it) => (
            <li key={it.id} className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-sky-300">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-700">{feedMap.get(it.feed_id) ?? "来源"}</span>
                {it.category_ai && <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700">{it.category_ai}</span>}
                {it.published_at && <time dateTime={it.published_at}>{fmt(it.published_at)}</time>}
              </div>
              <a
                href={it.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1.5 block font-medium text-slate-900 transition hover:text-sky-700"
              >
                {it.translated_title || it.title}
              </a>
              {it.translated_title && it.translated_title !== it.title && (
                <div className="mt-0.5 truncate text-xs text-slate-400">{it.title}</div>
              )}
              {(it.summary_ai || it.content_html) && (
                <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-slate-600">
                  {truncate(it.summary_ai || it.content_html, 160)}
                </p>
              )}
              {it.tags_ai && it.tags_ai.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {it.tags_ai.map((t) => (
                    <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600">#{t}</span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
