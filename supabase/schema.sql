-- ============================================
-- AI 手记 · 动态数据表结构（Phase 2/3 使用）
-- 在 Supabase SQL Editor 里整体执行即可
-- ============================================

-- RSS 订阅源
create table if not exists feeds (
  id             uuid primary key default gen_random_uuid(),
  title          text not null,
  url            text not null unique,
  category       text,                          -- 可选：归属分类
  enabled        boolean not null default true,
  last_fetched_at timestamptz,
  created_at     timestamptz not null default now()
);

-- 采集到的资讯条目（AI 处理结果也存这里）
create table if not exists items (
  id                 uuid primary key default gen_random_uuid(),
  feed_id            uuid references feeds(id) on delete cascade,
  title              text not null,
  url                text not null unique,       -- 用 url 去重
  author             text,
  published_at       timestamptz,
  content_html       text,                       -- 原始内容
  summary_ai         text,                       -- AI 生成的中文摘要
  translated_title   text,                       -- AI 翻译后的标题
  translated_summary text,                       -- AI 翻译后的摘要
  tags_ai            text[] not null default '{}',
  category_ai        text,
  status             text not null default 'new',-- new | processed | published | skipped
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists items_published_idx on items (published_at desc);
create index if not exists items_status_idx on items (status);
create index if not exists items_tags_ai_idx on items using gin (tags_ai);

-- updated_at 自动更新触发器
create or replace function set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists items_set_updated_at on items;
create trigger items_set_updated_at
  before update on items
  for each row execute function set_updated_at();

-- ============================================
-- 初始 RSS 源（可按需增删）
-- ============================================
insert into feeds (title, url, category) values
  ('Hacker News 首页', 'https://hnrss.org/frontpage', '资讯'),
  ('arXiv cs.AI', 'https://rss.arxiv.org/rss/cs.AI', '论文'),
  ('Hugging Face Blog', 'https://huggingface.co/blog/feed.xml', '博客'),
  ('The Gradient', 'https://thegradient.pub/rss/', '深度'),
  ('Simon Willison', 'https://simonwillison.net/atom/everything/', '博客'),
  ('少数派', 'https://sspai.com/feed', '中文'),
  ('IT之家', 'https://www.ithome.com/rss/', '中文')
on conflict (url) do nothing;
