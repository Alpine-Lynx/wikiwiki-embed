import { describe, expect, it } from "vitest";
import { fetchComment, normalizeCommentUrl } from "../src/comment.js";

const live = process.env.LIVE_TEST === "1" ? describe : describe.skip;

live("live comment page", () => {
  it("parses the supplied WIKIWIKI comment", async () => {
    const url = process.env.LIVE_COMMENT_URL;
    if (!url) throw new Error("Set LIVE_COMMENT_URL to a public individual comment URL.");

    const normalized = normalizeCommentUrl(url);
    const preview = await fetchComment(normalized);
    expect(preview.url).toBe(normalized);
    expect(preview.number).toBe(new URL(normalized).pathname.split("/").at(-1));
    expect(preview.body.length).toBeGreaterThan(0);
  }, 20_000);
});
