import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getAllPosts, getPostBySlug, SECTIONS } from "@/lib/posts";
import { formatDate } from "@/components/PostCard";
import { site } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllPosts().map((p) => ({ slug: p.slug.split("/") }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug.join("/"));
  if (!post) return {};
  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      title: post.title,
      description: post.summary,
      url: site.url + "/posts/" + post.slug,
      type: "article",
      publishedTime: post.date,
      tags: post.tags,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug.join("/"));
  if (!post) notFound();
  const section = SECTIONS.find((s) => s.slug === post.section);

  return (
    <article>
      <header className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <Link href={"/posts?section=" + post.section} className="rounded bg-sky-50 px-1.5 py-0.5 text-sky-700 transition hover:bg-sky-100">
            {section?.name ?? post.section}
          </Link>
          <time dateTime={post.date}>{formatDate(post.date)}</time>
          <span className="text-slate-300 dark:text-slate-600">·</span>
          <Link href={"/categories/" + encodeURIComponent(post.category)} className="transition hover:text-sky-700">
            {post.category}
          </Link>
        </div>
        <h1 className="mt-3 text-2xl font-bold leading-snug text-slate-900 dark:text-slate-100 md:text-3xl">{post.title}</h1>
        <div className="mt-4 flex flex-wrap gap-1.5">
          {post.tags.map((t) => (
            <Link key={t} href={"/tags/" + encodeURIComponent(t)} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:text-slate-400 transition hover:bg-sky-100 hover:text-sky-700">
              #{t}
            </Link>
          ))}
        </div>
      </header>

      <div className="prose mt-6 max-w-none rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 p-6 md:p-8">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
      </div>
    </article>
  );
}