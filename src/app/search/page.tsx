import type { Metadata } from "next";
import { getAllPosts } from "@/lib/posts";
import type { SearchDoc } from "@/lib/search";
import { SearchClient } from "@/components/SearchClient";

export const metadata: Metadata = { title: "搜索" };

export default function SearchPage() {
  const docs: SearchDoc[] = getAllPosts().map((p) => ({
    slug: p.slug,
    section: p.section,
    title: p.title,
    date: p.date,
    tags: p.tags,
    category: p.category,
    summary: p.summary,
    text: p.text.slice(0, 3000),
  }));

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">搜索</h1>
      <p className="mb-6 mt-2 text-sm text-slate-500 dark:text-slate-400">在全部文章的标题与正文中检索（客户端即时搜索，支持中文）</p>
      <SearchClient docs={docs} />
    </div>
  );
}