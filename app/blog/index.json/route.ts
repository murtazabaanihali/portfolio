import { feed } from "@/lib/blog/store";

export function GET() {
  return feed("blog/index.json", "application/json");
}
