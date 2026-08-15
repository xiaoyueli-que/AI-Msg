import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | null = null;

/**
 * 服务端专用的 Supabase 客户端。
 * 优先使用 service_role key（可读写、绕过 RLS）；没有时回退 anon key（只能读）。
 * 注意：此模块只能在 Server Component / Route Handler 中使用，绝不能导入客户端组件。
 */
export function getSupabase(): SupabaseClient {
  if (client) return client;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
  if (!url || !key) {
    throw new Error("缺少 Supabase 配置：请设置 SUPABASE_URL 和 SUPABASE_SERVICE_ROLE_KEY");
  }
  client = createClient(url, key, { auth: { persistSession: false } });
  return client;
}

export function hasSupabaseConfig(): boolean {
  return Boolean(process.env.SUPABASE_URL && (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY));
}
