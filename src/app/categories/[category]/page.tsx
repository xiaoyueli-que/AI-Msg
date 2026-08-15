import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getAllCategories, getPostsByCategory } from "@/lib/posts";
import { PostCard } from "@/components/PostCard";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllCategories().map(({ tag }) => ({ category: encodeURIComponent(tag) }));
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  return { title: decodeURIComponent(category) };
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  const decoded = decodeURIComponent(category);
  const posts = getPostsByCategory(decoded);
  if (posts.length === 0) notFound();

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">{decoded}</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">共 {posts.length} 篇文章</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {posts.map((p) => <PostCard key={p.slug} post={p} />)}
      </div>
    </div>
  );
}