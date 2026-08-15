import { getAllPosts } from "@/lib/posts";
import { site } from "@/lib/site";

const esc = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

export async function GET() {
  const posts = getAllPosts();
  const items = posts
    .map((p) => {
      const link = site.url + "/posts/" + p.slug;
      return (
        "    <item>" +
        "<title>" + esc(p.title) + "</title>" +
        "<link>" + esc(link) + "</link>" +
        "<guid isPermaLink=\"true\">" + esc(link) + "</guid>" +
        "<pubDate>" + new Date(p.date).toUTCString() + "</pubDate>" +
        "<description>" + esc(p.summary) + "</description>" +
        "<category>" + esc(p.category) + "</category>" +
        "</item>"
      );
    })
    .join("\n");

  const xml =
    '<?xml version="1.0" encoding="UTF-8"?>' + "\n" +
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">' + "\n" +
    "  <channel>" + "\n" +
    "    <title>" + esc(site.name) + "</title>" + "\n" +
    "    <link>" + esc(site.url) + "</link>" + "\n" +
    "    <description>" + esc(site.description) + "</description>" + "\n" +
    "    <language>zh-CN</language>" + "\n" +
    "    <atom:link href=\"" + esc(site.url + "/rss.xml") + "\" rel=\"self\" type=\"application/rss+xml\" />" + "\n" +
    items + "\n" +
    "  </channel>" + "\n" +
    "</rss>";

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
