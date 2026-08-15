import type { Metadata } from "next";
import Link from "next/link";
import { getAllCategories } from "@/lib/posts";

export const metadata: Metadata = { title: "分类" };

export default function CategoriesPage() {
  const categories = getAllCategories();
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">分类</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">共 {categories.length} 个分类</p>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {categories.map(({ tag: category, count }) => (
          <Link
            key={category}
            href={"/categories/" + encodeURIComponent(category)}
            className="flex items-center justify-between rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 px-4 py-3 transition hover:border-sky-300 hover:shadow-sm"
          >
            <span className="font-medium text-slate-900 dark:text-slate-100">{category}</span>
            <span className="text-sm text-slate-400 dark:text-slate-500">{count} 篇</span>
          </Link>
        ))}
      </div>
    </div>
  );
}