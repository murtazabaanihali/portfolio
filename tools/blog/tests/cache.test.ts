import { expect, test } from "bun:test";
import { edgeKey } from "../../../lib/blog/cache";

const key = (path: string) => edgeKey(new URL(path, "https://example.org"));

test("tracking and explicit first pages share canonical cache entries", () => {
  expect(key("/blog/test?UTM_source=x&fbclid=y")).toBe(key("/blog/test"));
  for (const path of ["/blog", "/api/posts"]) {
    expect(key(path + "?page=1")).toBe(key(path));
    expect(key(path + "?utm_id=z&page=2")).toBe("https://example.org" + path + "?page=2");
  }
});

test("search, filters and invalid pagination bypass the edge cache", () => {
  for (const query of ["q=x", "q=&page=1", "page=2&q=x&utm_id=y", "tag=x",
    "category=y", "page=0", "page=01", "page=1&page=2", "page=10000", "page=1.5"]) {
    expect(key("/blog?" + query)).toBeNull();
    expect(key("/api/posts?" + query)).toBeNull();
  }
  expect(key("/blog/test?page=2")).toBeNull();
});
