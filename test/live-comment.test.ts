import { describe, expect, it } from "vitest";
import { fetchComment } from "../src/comment.js";

const live = (globalThis as any).process?.env?.LIVE_TEST === "1" ? describe : describe.skip;

live("live comment page", () => {
  it("parses the supplied WIKIWIKI comment", async () => {
    const preview = await fetchComment("https://z.wikiwiki.jp/warthunder/topic/3445/26140");
    expect(preview.number).toBe("26140");
    expect(preview.body).toContain("核サンダー");
    expect(preview.publishedAt).toBe("2026-07-18T20:53:16+09:00");
  }, 20_000);
});
