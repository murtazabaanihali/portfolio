import { rawArticle } from "@/lib/blog/store";
import { siteUrl } from "@/lib/blog/config";
import { discoveryHeaders, unavailableResponse } from "@/lib/blog/discovery";
export const revalidate = 604800; // 7 days (high TTL)
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const post = await rawArticle(slug);
    if (!post) return new Response("Not found", { status: 404, headers: discoveryHeaders("text/plain") });
    return new Response(post, { headers: { ...discoveryHeaders("text/markdown"),
      Link: `<${siteUrl("/blog/" + slug)}>; rel="canonical"`, "X-Robots-Tag": "noindex, follow" } });
  } catch { return unavailableResponse(); }
}
