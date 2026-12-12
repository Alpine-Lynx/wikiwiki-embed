import { describe, expect, it } from "vitest";
import { findCommentUrls, normalizeCommentUrl, parseCommentPage } from "../src/comment.js";

describe("comment URL detection", () => {
  it("finds and normalizes individual comment URLs", () => {
    expect(findCommentUrls("見て https://zawazawa.jp/example-board/topic/123/456")).toEqual([
      "https://z.wikiwiki.jp/example-board/topic/123/456",
    ]);
  });
  it("ignores topic-only and unrelated URLs", () => {
    expect(findCommentUrls("https://z.wikiwiki.jp/example-board/topic/123 https://example.com/a")).toEqual([]);
    expect(() => normalizeCommentUrl("https://example.com/a/topic/1/2")).toThrow();
  });
});

describe("comment page parser", () => {
  it("extracts only body, timestamp and body image", () => {
    const html = `<html><head><meta property="article:published_time" content="2026-01-01T12:00:00+09:00"></head><body>
      <div class="comment comment-detail" id="comment-456"><div class="comment-header-body-container">
        <div class="header"><span class="posted-user">表示しない人</span></div>
        <div class="body"><p>サンプルのコメントです</p><a href="/image.png"><img src="/thumb.png"></a></div>
      </div></div></body></html>`;
    expect(parseCommentPage(html, "https://z.wikiwiki.jp/example-board/topic/123/456")).toEqual({
      url: "https://z.wikiwiki.jp/example-board/topic/123/456",
      number: "456",
      body: "サンプルのコメントです",
      publishedAt: "2026-01-01T12:00:00+09:00",
      imageUrl: "https://z.wikiwiki.jp/image.png",
    });
  });
});
