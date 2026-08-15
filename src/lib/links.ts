import fs from "node:fs";
import path from "node:path";

export interface CuratedLink {
  title: string;
  url: string;
  description?: string;
  tags?: string[];
}

export interface LinkCategory {
  name: string;
  description?: string;
  links: CuratedLink[];
}

/** 读取 data/links.json（精选导航数据） */
export function getLinkCategories(): LinkCategory[] {
  const file = path.join(process.cwd(), "data", "links.json");
  const raw = fs.readFileSync(file, "utf8");
  const parsed = JSON.parse(raw) as { categories: LinkCategory[] };
  return parsed.categories;
}
