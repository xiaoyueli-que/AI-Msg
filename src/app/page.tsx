import Link from "next/link";
import { getAllCategories, getAllPosts, getAllTags, getSectionCounts } from "@/lib/posts";
import { PostCard } from "@/components/PostCard";
import { getLinkCategories } from "@/lib/links";
import { site } from "@/lib/site";

export default function Home() {
  const posts = getAllPosts();
  const latest = posts.slice(0, 6);
  const tags = getAllTags();
  const categories = getAllCategories();
  const sections = getSectionCounts();
  const linkCats = getLinkCategories().slice(0, 3);

  return (
    <div className="space-y-12">
      {/* Hero */}
      <section className="rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-8">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{site.name}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-slate-600 dark:text-slate-400">{site.description}</p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm">
          <Link href="/links" className="rounded-md bg-sky-600 px-3.5 py-1.5 font-medium text-white transition hover:bg-sky-700">
            🧭 精选导航
          </Link>
          <Link href="/search" className="rounded-md border border-slate-300 dark:border-slate-700 bg-white px-3.5 py-1.5 font-medium text-slate-700 dark:text-slate-300 transition hover:border-sky-300 hover:text-sky-700">
            🔍 站内搜索
          </Link>
          <Link href="/rss.xml" className="rounded-md border border-slate-300 dark:border-slate-700 bg-white px-3.5 py-1.5 font-medium text-slate-700 dark:text-slate-300 transition hover:border-sky-300 hover:text-sky-700">
            📡 RSS 订阅
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-slate-100 dark:border-slate-800 pt-5 text-sm text-slate-500 dark:text-slate-400">
          <span><strong className="text-base text-slate-900 dark:text-slate-100">{posts.length}</strong> 篇文章</span>
          <span><strong className="text-base text-slate-900 dark:text-slate-100">{tags.length}</strong> 个标签</span>
          <span><strong className="text-base text-slate-900 dark:text-slate-100">{categories.length}</strong> 个分类</span>
        </div>
      </section>

      {/* 栏目 */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-slate-900 dark:text-slate-100">栏目</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {sections.map(({ section, count }) => (
            <Link
              key={section.slug}
              href={"/posts?section=" + section.slug}
              className="group rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-5 transition hover:border-sky-300 hover:shadow-sm"
            >
              <div className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-sky-700">{section.name}</div>
              <div className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{section.description}</div>
              <div className="mt-2 text-xs text-slate-400 dark:text-slate-500">{count} 篇</div>
            </Link>
          ))}
        </div>
      </section>

      {/* 最新文章 */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">最新文章</h2>
          <Link href="/posts" className="text-sm font-medium text-sky-600 hover:text-sky-700">查看全部 →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {latest.map((p) => <PostCard key={p.slug} post={p} />)}
        </div>
      </section>

      {/* 精选导航预览 */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">精选导航</h2>
          <Link href="/links" className="text-sm font-medium text-sky-600 hover:text-sky-700">查看全部 →</Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {linkCats.map((cat) => (
            <div key={cat.name} className="rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-5">
              <h3 className="font-medium text-slate-900 dark:text-slate-100">{cat.name}</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{cat.description}</p>
              <ul className="mt-3 space-y-2 text-sm">
                {cat.links.slice(0, 4).map((l) => (
                  <li key={l.url}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer" className="text-sky-600 transition hover:text-sky-700 hover:underline">
                      {l.title}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}