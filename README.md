# AI 手记

个人 AI 知识库网站：AI / Agent / LLM 的资讯、技巧、科普与架构实践。

- 框架：Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- 内容：Markdown 文件存 Git（`content/`），精选导航存 `data/links.json`
- 资讯：RSS 自动采集存入 Supabase，见 `/news`
- 部署：Vercel（免费档）

## 功能

- 📝 三个栏目：博客·讲解 / 笔记·资讯 / 实践·架构
- 🏷️ 标签、分类、按年归档
- 🔍 客户端全文搜索（中文分词友好）
- 🧭 精选导航页（`data/links.json`）
- 📰 资讯自动采集页（`/news`，RSS → Supabase）
- 📡 RSS 输出（`/rss.xml`）、sitemap（`/sitemap.xml`）
- 📄 草稿机制：frontmatter 写 `draft: true` 即隐藏

## 目录结构

```
content/                 # 文章（Markdown + frontmatter）
  blog/                  #   科普与讲解
  notes/                 #   资讯与笔记
  practices/             #   最佳实践与架构
data/links.json          # 精选导航数据
src/lib/posts.ts         # 内容层：读取/解析 frontmatter
src/lib/links.ts         # 读取导航数据
src/lib/search.ts        # 客户端检索打分
src/lib/supabase.ts      # Supabase 客户端（服务端）
src/lib/rss.ts           # RSS 采集逻辑
src/app/                 # 页面路由
supabase/schema.sql      # 数据库表 + 初始 RSS 源
```

## 写文章

1. 在 `content/<栏目>/` 下新建 `.md` 文件
2. 顶部写 frontmatter：

```yaml
---
title: "标题"
date: 2025-06-20          # 可加引号，防止被解析成 Date
tags: [agent, prompt]
category: 技巧
summary: "一句话摘要（可选，缺省取正文前 140 字）"
draft: false              # true = 草稿，不发布
---
正文 Markdown……
```

3. 提交推送，Vercel 自动重新构建发布

## 本地开发

```bash
npm install       # 已配置 .npmrc 走 npmmirror 国内镜像
npm run dev       # http://localhost:3000
npm run build     # 生产构建
```

## 资讯自动采集（Phase 2）

- 数据存 Supabase：`feeds`（RSS 源）、`items`（采集条目）
- 采集入口：`/api/cron`（Vercel Cron 每天 UTC 00:30 触发，见 `vercel.json`）
- 展示页：`/news`
- 环境变量：`SUPABASE_URL`、`SUPABASE_SERVICE_ROLE_KEY`、`CRON_SECRET`
- 首次使用：Supabase 建项目 → SQL Editor 执行 `supabase/schema.sql`（含初始 RSS 源）→ 配环境变量 → 手动触发一次 `/api/cron`

## 部署到 Vercel

1. 推送到 GitHub 仓库
2. [vercel.com](https://vercel.com) → New Project → 导入仓库，默认配置即可
3. 部署后设置环境变量 `NEXT_PUBLIC_SITE_URL=https://你的域名`，重新部署一次
4. （可选）在项目设置里绑定自定义域名

## 路线图

- ✅ Phase 1：静态内容站
- 🔄 Phase 2：RSS 自动采集（代码完成，待配 Supabase）
- ⬜ Phase 3：AI 处理（DeepSeek 摘要/翻译/打标签，见 `.env.example`）
- ⬜ Phase 4：打磨（暗色模式、SEO/OG、性能）
