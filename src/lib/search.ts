export interface SearchDoc {
  slug: string;
  section: string;
  title: string;
  date: string;
  tags: string[];
  category: string;
  summary: string;
  /** 正文纯文本（已截断，用于客户端检索） */
  text: string;
}

function normalize(s: string): string {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ");
}

/**
 * 切词：英文按空格切；中文按单字 + 二元组切，
 * 这样既能精确匹配单个汉字，也能匹配"提示词"这类多字词。
 */
export function tokenize(query: string): string[] {
  const normalized = normalize(query).trim();
  if (!normalized) return [];
  const tokens: string[] = [];
  for (const tok of normalized.split(/\s+/)) {
    if (/[\u4e00-\u9fff]/.test(tok)) {
      const chars = Array.from(tok);
      tokens.push(...chars);
      for (let i = 0; i < chars.length - 1; i++) tokens.push(chars[i] + chars[i + 1]);
      if (chars.length > 1) tokens.push(tok);
    } else {
      tokens.push(tok);
    }
  }
  return tokens;
}

/** 简单打分检索：标题命中权重更高，分数越高越靠前 */
export function search(docs: SearchDoc[], query: string): SearchDoc[] {
  const tokens = tokenize(query);
  if (tokens.length === 0) return [];
  const scored = docs
    .map((doc) => {
      const title = normalize(doc.title);
      const body = normalize(
        doc.summary + " " + doc.text + " " + doc.tags.join(" ") + " " + doc.category,
      );
      let score = 0;
      for (const t of tokens) {
        if (title.includes(t)) score += 5;
        if (body.includes(t)) score += 1;
      }
      return { doc, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 50)
    .map((x) => x.doc);
  return scored;
}
