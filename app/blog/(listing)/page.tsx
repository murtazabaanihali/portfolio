"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Separator } from "@/components/ui/separator";
import { BlogListing } from "@/components/blog/blog-listing";

function FilteredListing() {
  const query = useSearchParams();
  const page = Math.max(1, Number.parseInt(query.get("page") || "1", 10) || 1);
  return (
    <>
      {["q", "category", "tag", "page"].some(key => query.get(key)) &&
        <meta name="robots" content="noindex, follow" />}
      <BlogListing
        initialCategory={query.get("category") || undefined}
        initialTag={query.get("tag") || undefined}
        initialSearch={query.get("q") || undefined}
        initialPage={page}
      />
    </>
  );
}

export default function Blog() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 pb-16 pt-24 sm:px-6 sm:pb-24 sm:pt-28 md:px-8">
      <header className="pb-6 sm:pb-8">
        <h1 className="font-serif text-3xl font-bold leading-[1.15] tracking-tight sm:text-5xl md:text-6xl">
          Notes from building software.
        </h1>
        <p className="mt-3 max-w-2xl text-sm text-muted-foreground sm:mt-4 sm:text-base md:text-lg">
          Articles on engineering, building products, and the realities of
          running software businesses.
        </p>
      </header>

      <Separator className="mb-6 sm:mb-10" />

      <Suspense fallback={<p role="status">Loading articles…</p>}>
        <FilteredListing />
      </Suspense>
    </main>
  );
}
