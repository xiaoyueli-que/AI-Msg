import Link from "next/link";
import { SECTIONS } from "@/lib/sections";
import type { Post } from "@/lib/posts";

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(d);
}

export function PostCard({ post }: { post: Post }) {
  const section = SECTIONS.find((s) => s.slug === post.section);
  return (
    <article className="group rounded-lg border border-slate-200 bg-white p-5 transition hover:border-sky-300 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:hover:border-sky-700">
      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300">{section?.short ?? post.section}</span>
        <time dateTime={post.date}>{formatDate(post.date)}</time>
        <span className="text-slate-300 dark:text-slate-600">·</span>
        <span>{post.category}</span>
      </div>
      <h2 className="mt-2 text-lg font-semibold leading-snug text-slate-900 group-hover:text-sky-700 dark:text-slate-100 dark:group-hover:text-sky-400">
        <Link href={"/posts/" + post.slug}>{post.title}</Link>
      </h2>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{post.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {post.tags.map((t) => (
          <Link
            key={t}
            href={"/tags/" + encodeURIComponent(t)}
            className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 transition hover:bg-sky-100 hover:text-sky-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-sky-900/50 dark:hover:text-sky-300"
          >
            #{t}
          </Link>
        ))}
      </div>
    </article>
  );
}
