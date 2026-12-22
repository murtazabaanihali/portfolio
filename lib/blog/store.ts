import "server-only";
import { cache } from "react";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { cdnUrl } from "./config";
import type { Post } from "./contract";
import { discoveryHeaders, unavailableResponse } from "./discovery";
import { validSlug } from "./public";

interface Bucket {
  get(key: string): Promise<{ body: ReadableStream<Uint8Array> } | null>;
}

async function read(key: string) {
  const { env } = await getCloudflareContext({ async: true });
  const bucket = (env as { BLOG_CONTENT?: Bucket }).BLOG_CONTENT;
  const object = await bucket?.get(key);
  if (object) return object.body;
  if (bucket && process.env.NODE_ENV === "production") return null;

  // Local development reads public files without S3 credentials.
  const response = await fetch(cdnUrl(key), { cache: "no-store" });
  if (response.status === 404) return null;
  if (!response.ok) throw new Error("Blog CDN unavailable");
  return response.body;
}

export const getArticleMeta = cache(async (slug: string) => {
  if (!validSlug(slug)) return null;
  const body = await read(`blog/posts/${slug}/meta.json`);
  if (!body) return null;
  return await new Response(body).json() as { meta: Post; key: string };
});

export async function rawArticle(slug: string) {
  const entry = await getArticleMeta(slug);
  return entry && read(entry.key);
}

export async function feed(key: string, type: string) {
  try {
    const body = await read(key);
    if (body) return new Response(body, { headers: discoveryHeaders(type) });
  } catch (error) {
    console.error("Blog feed unavailable", error);
  }
  return unavailableResponse();
}
