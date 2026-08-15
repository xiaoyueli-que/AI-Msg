import type { Metadata } from "next";
import Link from "next/link";
import { getAllTags } from "@/lib/posts";

export const metadata: Metadata = { title: "标签" };

export default function TagsPage() {
  const tags = getAllTags();
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">标签</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">共 {tags.length} 个标签</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {tags.map(({ tag, count }) => (
          <Link
            key={tag}
            href={"/tags/" + encodeURIComponent(tag)}
            className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 px-3 py-2 text-sm text-slate-700 dark:text-slate-300 transition hover:border-sky-300 hover:text-sky-700"
          >
            #{tag} <span className="ml-1 text-xs text-slate-400 dark:text-slate-500">{count}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}