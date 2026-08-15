import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

import { SECTIONS, type Section } from "./sections";

export { SECTIONS, type Section };

export interface Post {
  /** 形如 "blog/what-is-an-llm" */
  slug: string;
  section: string;
  title: string;
  /** ISO 日期字符串 */
  date: string;
  tags: string[];
  category: string;
  summary: string;
  draft: boolean;
  /** 原始 Markdown 正文 */
  content: string;
  /** 去掉 Markdown 语法的纯文本，用于搜索与摘要兜底 */
  text: string;
}

export interface TagCount {
  tag: string;
  count: number;
}

const CONTENT_DIR = path.join(process.cwd(), "content");

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.name.endsWith(".md")) out.push(full);
  }
  return out;
}

/** 去掉 Markdown 语法，得到可检索的纯文本 */
export function stripMarkdown(md: string): string {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_~>|-]/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function asList(v: unknown): string[] {
  if (Array.isArray(v)) return v.map(String);
  if (typeof v === "string") return v.split(",").map((s) => s.trim()).filter(Boolean);
  return [];
}

function parsePost(file: string): Post {
  const raw = fs.readFileSync(file, "utf8");
  const { data, content } = matter(raw);
  const rel = path.relative(CONTENT_DIR, file).replaceAll("\\", "/");
  const slug = rel.replace(/\.md$/, "");
  const section = slug.split("/")[0];
  const text = stripMarkdown(content);
  const title = typeof data.title === "string" ? data.title : slug;
  // gray-matter 会把未加引号的 YAML 日期解析成 Date 对象，统一转为 ISO 字符串
  const rawDate = data.date;
  let date = "";
  if (rawDate instanceof Date) {
    date = rawDate.toISOString().slice(0, 10);
  } else if (typeof rawDate === "string") {
    date = rawDate;
  }
  const tags = asList(data.tags);
  const category = typeof data.category === "string" && data.category ? data.category : section;
  const summary =
    typeof data.summary === "string" && data.summary.trim() ? data.summary.trim() : text.slice(0, 140);
  return { slug, section, title, date, tags, category, summary, draft: data.draft === true, content, text };
}

/** 全部已发布文章（草稿除外），按日期倒序 */
export function getAllPosts(): Post[] {
  const all: Post[] = [];
  for (const s of SECTIONS) {
    for (const f of walk(path.join(CONTENT_DIR, s.slug))) all.push(parsePost(f));
  }
  return all.filter((p) => !p.draft).sort((a, b) => b.date.localeCompare(a.date));
}

export function getPostBySlug(slug: string): Post | undefined {
  return getAllPosts().find((p) => p.slug === slug);
}

export function getPostsByTag(tag: string): Post[] {
  return getAllPosts().filter((p) => p.tags.includes(tag));
}

export function getPostsByCategory(category: string): Post[] {
  return getAllPosts().filter((p) => p.category === category);
}

export function getAllTags(): TagCount[] {
  const map = new Map<string, number>();
  for (const p of getAllPosts()) {
    for (const t of p.tags) map.set(t, (map.get(t) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"));
}

export function getAllCategories(): TagCount[] {
  const map = new Map<string, number>();
  for (const p of getAllPosts()) map.set(p.category, (map.get(p.category) ?? 0) + 1);
  return [...map.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, "zh-CN"));
}

export function getSectionCounts(): { section: Section; count: number }[] {
  return SECTIONS.map((section) => ({
    section,
    count: getAllPosts().filter((p) => p.section === section.slug).length,
  }));
}