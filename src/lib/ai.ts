import { getSupabase } from "./supabase";

interface PendingItem {
  id: string;
  title: string;
  content_html: string | null;
}

export interface AIResult {
  summary_ai: string;
  translated_title: string;
  tags_ai: string[];
  category_ai: string;
}

const CATEGORIES = "模型、工具、论文、应用、资讯、观点";

function extractJson(s: string): Record<string, unknown> {
  const cleaned = s.trim().replace(/^```json\s*/, "").replace(/```$/, "").trim();
  try {
    return JSON.parse(cleaned) as Record<string, unknown>;
  } catch {
    /* 继续尝试提取 */
  }
  const m = cleaned.match(/\{[\s\S]*\}/);
  if (m) {
    try {
      return JSON.parse(m[0]) as Record<string, unknown>;
    } catch {
      /* fallthrough */
    }
  }
  throw new Error("无法解析 AI 返回的 JSON");
}

async function callDeepSeek(prompt: string): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) throw new Error("缺少 DEEPSEEK_API_KEY");
  const baseUrl = (process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com").replace(/\/$/, "");
  const model = process.env.DEEPSEEK_MODEL || "deepseek-chat";

  const res = await fetch(baseUrl + "/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + apiKey },
    body: JSON.stringify({
      model,
      messages: [
        {
          role: "system",
          content:
            "你是一名中文 AI 资讯编辑。你会收到一条 AI 相关资讯，请用中文提炼摘要、翻译标题、打标签并归类。始终只返回一个 JSON 对象，不要输出任何其他文字。",
        },
        { role: "user", content: prompt },
      ],
      temperature: 0.3,
      response_format: { type: "json_object" },
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error("DeepSeek API " + res.status + ": " + body.slice(0, 200));
  }
  const data = await res.json();
  const content: string = data?.choices?.[0]?.message?.content ?? "";
  if (!content) throw new Error("DeepSeek 返回为空");
  return content;
}

async function processOne(item: PendingItem): Promise<AIResult> {
  const text = (item.content_html || "").slice(0, 3000);
  const prompt = [
    "请处理下面这条资讯，返回 JSON（各字段都用中文）：",
    "",
    "标题：" + item.title,
    "正文（可能为空）：" + (text || "（无）"),
    "",
    '返回格式：{"summary_ai":"一句话中文摘要(60字内)","translated_title":"中文标题","tags_ai":["标签1","标签2","标签3"],"category_ai":"分类"}',
    "分类只能从这些里选一个：" + CATEGORIES,
    "标签给 2~4 个，尽量简短（如：LLM、Agent、RAG、多模态、基准评测）。",
  ].join("\n");

  const content = await callDeepSeek(prompt);
  const parsed = extractJson(content);
  const tags = Array.isArray(parsed.tags_ai) ? parsed.tags_ai.map(String) : [];
  return {
    summary_ai: typeof parsed.summary_ai === "string" ? parsed.summary_ai : "",
    translated_title: typeof parsed.translated_title === "string" ? parsed.translated_title : "",
    tags_ai: tags,
    category_ai: typeof parsed.category_ai === "string" ? parsed.category_ai : "",
  };
}

export interface ProcessResult {
  processed: number;
  failed: number;
  errors: string[];
}

/**
 * 处理状态为 new 且未生成摘要的条目：调 DeepSeek 生成摘要/翻译/标签，写回 items。
 * 处理失败的条目标记为 failed，避免反复重试烧钱。
 */
export async function processPendingItems(limit = 20, concurrency = 4): Promise<ProcessResult> {
  const sb = getSupabase();
  const { data, error } = await sb
    .from("items")
    .select("id, title, content_html")
    .eq("status", "new")
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw new Error("读取待处理 items 失败：" + error.message);
  const pending = (data ?? []) as PendingItem[];

  let processed = 0;
  let failed = 0;
  const errors: string[] = [];

  for (let i = 0; i < pending.length; i += concurrency) {
    const batch = pending.slice(i, i + concurrency);
    const results = await Promise.all(
      batch.map(async (item) => {
        try {
          const r = await processOne(item);
          const { error: upErr } = await sb
            .from("items")
            .update({ ...r, status: "processed" })
            .eq("id", item.id);
          if (upErr) throw new Error(upErr.message);
          return { ok: true, title: item.title };
        } catch (e) {
          const msg = e instanceof Error ? e.message : String(e);
          await sb.from("items").update({ status: "failed" }).eq("id", item.id);
          return { ok: false, title: item.title, msg };
        }
      }),
    );
    for (const r of results) {
      if (r.ok) processed++;
      else {
        failed++;
        errors.push(r.title + ": " + r.msg);
      }
    }
  }

  return { processed, failed, errors };
}
