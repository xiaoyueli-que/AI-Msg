import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.name, template: "%s · " + site.name },
  description: site.description,
  openGraph: {
    title: site.name,
    description: site.description,
    url: site.url,
    siteName: site.name,
    type: "website",
    locale: "zh_CN",
  },
  twitter: {
    card: "summary",
    title: site.name,
    description: site.description,
  },
};

// 在首帧渲染前根据 localStorage/系统偏好设置暗色，避免闪烁
const themeInitScript = `(function(){try{var t=localStorage.getItem('theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark')}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-slate-50 font-sans text-slate-800 dark:bg-slate-950 dark:text-slate-200">
        <Nav />
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
        <footer className="mt-8 border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
          <div className="mx-auto max-w-4xl px-4">
            <p>
              © {new Date().getFullYear()} {site.name} ·{" "}
              <Link
                href="/rss.xml"
                className="underline decoration-slate-300 underline-offset-2 hover:text-sky-700 dark:decoration-slate-600 dark:hover:text-sky-400"
              >
                RSS
              </Link>{" "}
              · 用 Next.js 构建
            </p>
          </div>
        </footer>
      </body>
    </html>
  );
}
