export interface Section {
  slug: string;
  name: string;
  short: string;
  description: string;
}

/** 三个固定栏目，对应 content/ 下的目录 */
export const SECTIONS: Section[] = [
  { slug: "blog", name: "博客 · 讲解", short: "博客", description: "AI / LLM / Agent 的科普与深度讲解" },
  { slug: "notes", name: "笔记 · 资讯", short: "笔记", description: "资讯动态、零散笔记与链接收藏" },
  { slug: "practices", name: "实践 · 架构", short: "实践", description: "最佳实践、DDD 与架构设计方法" },
];
