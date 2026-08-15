"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { site } from "@/lib/site";

const links = [
  { href: "/", label: "首页" },
  { href: "/posts", label: "文章" },
  { href: "/news", label: "资讯" },
  { href: "/links", label: "精选导航" },
  { href: "/archive", label: "归档" },
  { href: "/tags", label: "标签" },
  { href: "/categories", label: "分类" },
  { href: "/search", label: "搜索" },
];

export function Nav() {
  const pathname = usePathname();
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/85 backdrop-blur">
      <nav className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
        <Link href="/" className="text-lg font-bold tracking-tight text-slate-900">
          AI<span className="text-sky-600">手记</span>
        </Link>
        <div className="flex flex-wrap items-center gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={
                isActive(l.href)
                  ? "rounded-md bg-sky-100 px-2.5 py-1 font-medium text-sky-800"
                  : "rounded-md px-2.5 py-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
