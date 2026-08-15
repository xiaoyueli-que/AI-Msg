import type { Metadata } from "next";
import { getLinkCategories } from "@/lib/links";

export const metadata: Metadata = { title: "精选导航" };

export default function LinksPage() {
  const cats = getLinkCategories();
  const total = cats.reduce((n, c) => n + c.links.length, 0);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">精选导航</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
        共 {cats.length} 个分类、{total} 个链接。数据在 data/links.json，随时可加。
      </p>
      <div className="mt-8 space-y-10">
        {cats.map((cat) => (
          <section key={cat.name}>
            <h2 className="flex items-baseline gap-2 text-lg font-semibold text-slate-900 dark:text-slate-100">
              {cat.name}
              <span className="text-sm font-normal text-slate-400 dark:text-slate-500">{cat.links.length}</span>
            </h2>
            {cat.description && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{cat.description}</p>}
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {cat.links.map((l) => (
                <a
                  key={l.url}
                  href={l.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-4 transition hover:border-sky-300 hover:shadow-sm"
                >
                  <div className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-sky-700">{l.title}</div>
                  {l.description && <div className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{l.description}</div>}
                  <div className="mt-2 truncate text-xs text-slate-400 dark:text-slate-500">{l.url.replace(/^https?:\/\//, "")}</div>
                  {l.tags && l.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {l.tags.map((t) => (
                        <span key={t} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:text-slate-400">{t}</span>
                      ))}
                    </div>
                  )}
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}