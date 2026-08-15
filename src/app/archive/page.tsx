import type { Metadata } from "next";
import Link from "next/link";
import { getAllPosts, type Post } from "@/lib/posts";

export const metadata: Metadata = { title: "归档" };

function shortDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" }).format(d);
}

export default function ArchivePage() {
  const posts = getAllPosts();
  const byYear = new Map<string, Post[]>();
  for (const p of posts) {
    const y = p.date.slice(0, 4) || "未知";
    if (!byYear.has(y)) byYear.set(y, []);
    byYear.get(y)!.push(p);
  }
  const years = [...byYear.entries()].sort((a, b) => b[0].localeCompare(a[0]));

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">归档</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">按时间浏览全部 {posts.length} 篇文章</p>
      <div className="mt-8 space-y-8">
        {years.map(([year, list]) => (
          <section key={year}>
            <h2 className="mb-3 flex items-center gap-3 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {year}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">{list.length} 篇</span>
            </h2>
            <ul>
              {list.map((p) => (
                <li key={p.slug} className="flex flex-wrap items-baseline gap-x-3 rounded-md px-2 py-1.5 transition hover:bg-white">
                  <time className="w-20 shrink-0 text-sm text-slate-400 dark:text-slate-500">{shortDate(p.date)}</time>
                  <Link href={"/posts/" + p.slug} className="text-sm text-slate-700 dark:text-slate-300 transition hover:text-sky-700">
                    {p.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}