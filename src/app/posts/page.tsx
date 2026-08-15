import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts, SECTIONS } from "@/lib/posts";
import { PostCard } from "@/components/PostCard";

export const metadata: Metadata = { title: "全部文章" };

interface Props {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function buildHref(keep: { section?: string; tag?: string; category?: string }): string {
  const sp = new URLSearchParams();
  if (keep.section) sp.set("section", keep.section);
  if (keep.tag) sp.set("tag", keep.tag);
  if (keep.category) sp.set("category", keep.category);
  const qs = sp.toString();
  return qs ? "/posts?" + qs : "/posts";
}

export default async function PostsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const section = typeof sp.section === "string" ? sp.section : undefined;
  const tag = typeof sp.tag === "string" ? sp.tag : undefined;
  const category = typeof sp.category === "string" ? sp.category : undefined;

  let posts = getAllPosts();
  if (section) posts = posts.filter((p) => p.section === section);
  if (tag) posts = posts.filter((p) => p.tags.includes(tag));
  if (category) posts = posts.filter((p) => p.category === category);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">全部文章</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">共 {posts.length} 篇</p>

      {/* 栏目切换 */}
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        <Link href="/posts" className={!section ? "rounded-md bg-sky-600 px-3 py-1.5 font-medium text-white" : "rounded-md border border-slate-300 dark:border-slate-700 bg-white px-3 py-1.5 text-slate-700 dark:text-slate-300 transition hover:border-sky-300"}>
          全部
        </Link>
        {SECTIONS.map((s) => (
          <Link key={s.slug} href={"/posts?section=" + s.slug} className={section === s.slug ? "rounded-md bg-sky-600 px-3 py-1.5 font-medium text-white" : "rounded-md border border-slate-300 dark:border-slate-700 bg-white px-3 py-1.5 text-slate-700 dark:text-slate-300 transition hover:border-sky-300"}>
            {s.name}
          </Link>
        ))}
      </div>

      {/* 当前筛选条件 */}
      {(tag || category) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
          <span className="text-slate-500 dark:text-slate-400">筛选：</span>
          {tag && (
            <Link href={buildHref({ section, category })} className="rounded-full bg-sky-100 px-3 py-1 text-sky-800 transition hover:bg-sky-200">
              #{tag} ✕
            </Link>
          )}
          {category && (
            <Link href={buildHref({ section, tag })} className="rounded-full bg-sky-100 px-3 py-1 text-sky-800 transition hover:bg-sky-200">
              {category} ✕
            </Link>
          )}
          <Link href="/posts" className="text-xs text-slate-400 dark:text-slate-500 underline underline-offset-2 hover:text-slate-600 dark:text-slate-400">清除全部</Link>
        </div>
      )}

      {posts.length === 0 ? (
        <p className="mt-10 text-sm text-slate-500 dark:text-slate-400">这个筛选条件下还没有文章。</p>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {posts.map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
      )}
    </div>
  );
}