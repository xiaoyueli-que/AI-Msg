import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getSupabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

interface NewsDetail {
  id: string;
  feed_id: string;
  title: string;
  url: string;
  author: string | null;
  published_at: string | null;
  content_html: string | null;
  summary_ai: string | null;
  translated_title: string | null;
  tags_ai: string[] | null;
  category_ai: string | null;
}

function fmt(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("zh-CN", { year: "numeric", month: "long", day: "numeric" }).format(d);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const sb = getSupabase();
    const { data } = await sb.from("items").select("translated_title, title, summary_ai").eq("id", id).maybeSingle();
    const title = data?.translated_title || data?.title || "资讯详情";
    return { title, description: data?.summary_ai || undefined };
  } catch {
    return { title: "资讯详情" };
  }
}

export default async function NewsDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sb = getSupabase();
  const { data, error } = await sb.from("items").select("*").eq("id", id).maybeSingle();
  if (error || !data) notFound();
  const item = data as unknown as NewsDetail;

  let feedTitle = "来源";
  const { data: feed } = await sb.from("feeds").select("title").eq("id", item.feed_id).maybeSingle();
  if (feed?.title) feedTitle = feed.title;

  return (
    <div>
      <Link href="/news" className="text-sm text-slate-500 hover:text-sky-700 dark:text-slate-400 dark:hover:text-sky-400">
        ← 返回资讯列表
      </Link>

      <article className="mt-4 rounded-xl border border-slate-200 bg-white p-6 md:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300">{feedTitle}</span>
          {item.category_ai && <span className="rounded bg-emerald-50 px-1.5 py-0.5 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">{item.category_ai}</span>}
          {item.published_at && <time dateTime={item.published_at}>{fmt(item.published_at)}</time>}
        </div>

        <h1 className="mt-3 text-2xl font-bold leading-snug text-slate-900 dark:text-slate-100">{item.translated_title || item.title}</h1>
        {item.translated_title && item.translated_title !== item.title && (
          <p className="mt-1 text-sm text-slate-400 dark:text-slate-500">{item.title}</p>
        )}

        {item.summary_ai && (
          <div className="mt-5 rounded-lg bg-sky-50 p-4 text-sm leading-7 text-slate-700 dark:bg-sky-950/40 dark:text-slate-300">
            <span className="mr-2 font-semibold text-sky-700 dark:text-sky-400">AI 摘要</span>
            {item.summary_ai}
          </div>
        )}

        {item.content_html && (
          <div className="prose mt-6 max-w-none">
            <h2>原文摘要</h2>
            <p>{item.content_html}</p>
          </div>
        )}

        {item.tags_ai && item.tags_ai.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {item.tags_ai.map((t) => (
              <Link key={t} href={"/news?tag=" + encodeURIComponent(t)} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600 hover:bg-sky-100 hover:text-sky-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-sky-900/50 dark:hover:text-sky-300">
                #{t}
              </Link>
            ))}
          </div>
        )}

        <div className="mt-6 border-t border-slate-100 pt-5 dark:border-slate-800">
          <a
            href={item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-400"
          >
            阅读原文 ↗
          </a>
        </div>
      </article>
    </div>
  );
}
