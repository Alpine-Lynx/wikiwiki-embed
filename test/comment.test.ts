import { describe, expect, it } from "vitest";
import { findCommentUrls, normalizeCommentUrl, parseCommentPage } from "../src/comment.js";

describe("comment URL detection", () => {
  it("finds and normalizes individual comment URLs", () => {
    expect(findCommentUrls("見て https://zawazawa.jp/warthunder/topic/3445/26140")).toEqual([
      "https://z.wikiwiki.jp/warthunder/topic/3445/26140",
    ]);
  });
  it("ignores topic-only and unrelated URLs", () => {
    expect(findCommentUrls("https://z.wikiwiki.jp/warthunder/topic/3445 https://example.com/a")).toEqual([]);
    expect(() => normalizeCommentUrl("https://example.com/a/topic/1/2")).toThrow();
  });
});

describe("comment page parser", () => {
  it("extracts only body, timestamp and body image", () => {
    const html = `<html><head><meta property="article:published_time" content="2026-07-18T20:53:16+09:00"></head><body>
      <div class="comment comment-detail" id="comment-26140"><div class="comment-header-body-container">
        <div class="header"><span class="posted-user">表示しない人</span></div>
        <div class="body"><p>核サンダーの空母戦版がほしい</p><a href="/image.png"><img src="/thumb.png"></a></div>
      </div></div></body></html>`;
    expect(parseCommentPage(html, "https://z.wikiwiki.jp/warthunder/topic/3445/26140")).toEqual({
      url: "https://z.wikiwiki.jp/warthunder/topic/3445/26140",
      number: "26140",
      body: "核サンダーの空母戦版がほしい",
      publishedAt: "2026-07-18T20:53:16+09:00",
      imageUrl: "https://z.wikiwiki.jp/image.png",
    });
  });
});
