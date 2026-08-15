import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { Nav } from "@/components/Nav";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: site.name,
    template: "%s · " + site.name,
  },
  description: site.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-slate-50 font-sans text-slate-800">
        <Nav />
        <main className="mx-auto max-w-4xl px-4 py-8">{children}</main>
        <footer className="mt-8 border-t border-slate-200 py-6 text-center text-sm text-slate-500">
          <div className="mx-auto max-w-4xl px-4">
            <p>
              © {new Date().getFullYear()} {site.name} ·{" "}
              <Link href="/rss.xml" className="underline decoration-slate-300 underline-offset-2 hover:text-sky-700">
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
