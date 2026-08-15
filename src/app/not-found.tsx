import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-6xl font-bold text-slate-200">404</p>
      <h1 className="mt-4 text-xl font-semibold text-slate-900 dark:text-slate-100">页面不存在</h1>
      <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">链接可能已失效，或者内容被移动了。</p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-sky-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-sky-700"
      >
        回到首页
      </Link>
    </div>
  );
}