"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { search, type SearchDoc } from "@/lib/search";
import { formatDate } from "@/components/PostCard";

export function SearchClient({ docs }: { docs: SearchDoc[] }) {
  const [q, setQ] = useState("");
  const results = useMemo(() => search(docs, q), [q, docs]);

  return (
    <div>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="搜索标题、正文、标签……（支持中文分词）"
        autoFocus
        className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-sky-500 dark:focus:ring-sky-900"
      />
      <div className="mt-6">
        {q.trim() === "" ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">
            共索引 {docs.length} 篇文章。输入关键词试试，例如「agent」「DDD」「科普」。
          </p>
        ) : results.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">没有找到与「{q}」相关的内容，换个关键词试试。</p>
        ) : (
          <>
            <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">找到 {results.length} 条结果：</p>
            <ul className="space-y-4">
              {results.map((doc) => (
                <li key={doc.slug} className="rounded-lg border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                  <Link href={"/posts/" + doc.slug} className="text-base font-semibold text-slate-900 hover:text-sky-700 dark:text-slate-100 dark:hover:text-sky-400">
                    {doc.title}
                  </Link>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{formatDate(doc.date)}</span>
                    <span className="text-slate-300 dark:text-slate-600">·</span>
                    <span>{doc.category}</span>
                    {doc.tags.map((t) => (
                      <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-400">#{t}</span>
                    ))}
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{doc.summary}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </div>
  );
}
