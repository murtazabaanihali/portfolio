import { feed } from "@/lib/blog/store";

export function GET() {
  return feed("blog/rss.xml", "application/rss+xml");
}
