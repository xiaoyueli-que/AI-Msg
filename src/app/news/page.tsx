import type { Metadata } from "next";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";

export const metadata: Metadata = { title: "资讯" };
export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;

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

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function fmt(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" }).format(d);
}

export default async function NewsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const category = typeof sp.category === "string" ? sp.category : undefined;
  const tag = typeof sp.tag === "string" ? sp.tag : undefined;
  const page = Math.max(1, Number(sp.page) || 1);

  let items: NewsItem[] = [];
  let feedMap = new Map<string, string>();
  let categories: string[] = [];
  let total = 0;
  let error: string | null = null;

  try {
    const sb = getSupabase();

    // 聚合分类（用于筛选栏）
    const { data: catRows } = await sb
      .from("items")
      .select("category_ai")
      .not("summary_ai", "is", null)
      .not("category_ai", "is", null)
      .limit(500);
    categories = [...new Set((catRows ?? []).map((r) => r.category_ai).filter(Boolean))];

    // 构建带筛选的查询
    let base = sb.from("items").select("id, feed_id, title, url, published_at, summary_ai, translated_title, tags_ai, category_ai, content_html", { count: "exact", head: false }).not("summary_ai", "is", null);
    if (category) base = base.eq("category_ai", category);
    if (tag) base = base.contains("tags_ai", [tag]);

    const from = (page - 1) * PAGE_SIZE;
    const to = from + PAGE_SIZE - 1;
    const { data, count, error: err } = await base
      .order("published_at", { ascending: false, nullsFirst: false })
      .range(from, to);
    if (err) throw new Error(err.message);
    items = (data ?? []) as unknown as NewsItem[];
    total = count ?? 0;

    const { data: feedsData, error: feedErr } = await sb.from("feeds").select("id, title");
    if (feedErr) throw new Error(feedErr.message);
    for (const f of feedsData ?? []) feedMap.set(f.id, f.title);
  } catch (e) {
    error = e instanceof Error ? e.message : String(e);
  }

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const buildHref = (p: number) => {
    const q = new URLSearchParams();
    if (category) q.set("category", category);
    if (tag) q.set("tag", tag);
    if (p > 1) q.set("page", String(p));
    const s = q.toString();
    return "/news" + (s ? "?" + s : "");
  };

  if (error) {
    return (
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">资讯</h1>
        <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm leading-6 text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          <p className="font-medium">数据源尚未配置</p>
          <p className="mt-1">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">资讯</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        来自 RSS 源的自动采集，AI 生成中文摘要与标签。共 {total} 条已翻译资讯。
      </p>

      {/* 筛选栏 */}
      {(categories.length > 0 || category || tag) && (
        <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
          <Link
            href="/news"
            className={!category && !tag ? "rounded-md bg-sky-600 px-3 py-1.5 font-medium text-white" : "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-700"}
          >
            全部
          </Link>
          {categories.map((c) => (
            <Link
              key={c}
              href={"/news?category=" + encodeURIComponent(c)}
              className={category === c ? "rounded-md bg-sky-600 px-3 py-1.5 font-medium text-white" : "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-700"}
            >
              {c}
            </Link>
          ))}
          {tag && (
            <Link href={buildHref(1).replace(/[?&]tag=[^&]*/, "") || "/news"} className="rounded-full bg-sky-100 px-3 py-1 text-sky-800 dark:bg-sky-900/50 dark:text-sky-300">
              #{tag} ✕
            </Link>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <p className="mt-8 text-sm text-slate-500 dark:text-slate-400">这个筛选条件下还没有资讯。</p>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((it) => (
            <li key={it.id} className="rounded-lg border border-slate-200 bg-white p-4 transition hover:border-sky-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300">{feedMap.get(it.feed_id) ?? "来源"}</span>
                {it.category_ai && (
                  <Link href={"/news?category=" + encodeURIComponent(it.category_ai)} className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/40 dark:text-emerald-300">
                    {it.category_ai}
                  </Link>
                )}
                {it.published_at && <time dateTime={it.published_at}>{fmt(it.published_at)}</time>}
              </div>
              <Link
                href={"/news/" + it.id}
                className="mt-1.5 block font-medium text-slate-900 transition hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400"
              >
                {it.translated_title || it.title}
              </Link>
              {it.translated_title && it.translated_title !== it.title && (
                <div className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">{it.title}</div>
              )}
              {it.summary_ai && (
                <p className="mt-1.5 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{it.summary_ai}</p>
              )}
              {it.tags_ai && it.tags_ai.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {it.tags_ai.map((t) => (
                    <Link key={t} href={"/news?tag=" + encodeURIComponent(t)} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 hover:bg-sky-100 hover:text-sky-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-sky-900/50 dark:hover:text-sky-300">
                      #{t}
                    </Link>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      {/* 分页 */}
      {totalPages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-3 text-sm">
          {page > 1 ? (
            <Link href={buildHref(page - 1)} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-700">
              ← 上一页
            </Link>
          ) : (
            <span className="rounded-md border border-slate-200 px-3 py-1.5 text-slate-300 dark:border-slate-800 dark:text-slate-600">← 上一页</span>
          )}
          <span className="text-slate-500 dark:text-slate-400">
            {page} / {totalPages}
          </span>
          {page < totalPages ? (
            <Link href={buildHref(page + 1)} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-slate-700 hover:border-sky-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-sky-700">
              下一页 →
            </Link>
          ) : (
            <span className="rounded-md border border-slate-200 px-3 py-1.5 text-slate-300 dark:border-slate-800 dark:text-slate-600">下一页 →</span>
          )}
        </nav>
      )}
    </div>
  );
}
