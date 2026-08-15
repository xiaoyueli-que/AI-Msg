import type { MetadataRoute } from "next";
import { getAllPosts } from "@/lib/posts";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const statics = ["", "/posts", "/links", "/archive", "/tags", "/categories", "/search"].map((p) => ({
    url: site.url + p,
    lastModified: new Date(),
  }));
  const posts = getAllPosts().map((p) => ({
    url: site.url + "/posts/" + p.slug,
    lastModified: new Date(p.date),
  }));
  return [...statics, ...posts];
}
