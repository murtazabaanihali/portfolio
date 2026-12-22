import { feed } from "@/lib/blog/store";

export function GET() {
  return feed("blog/llms.txt", "text/plain");
}
