import * as cheerio from "cheerio";
import { convert } from "html-to-text";

const COMMENT_URL = /^\/(?:([^/]+))\/topic\/(\d+)\/(\d+)\/?$/;

export interface CommentPreview {
  url: string;
  number: string;
  body: string;
  publishedAt?: string;
  imageUrl?: string;
}

export function findCommentUrls(content: string): string[] {
  const matches = content.match(/https?:\/\/(?:z\.wikiwiki\.jp|zawazawa\.jp)\/[^\s<>]+/gi) ?? [];
  const unique = new Set<string>();
  for (const match of matches) {
    const trimmed = match.replace(/[)>\]】。、，．!?！？]+$/g, "");
    try {
      unique.add(normalizeCommentUrl(trimmed));
    } catch {
      // A topic URL without a comment number is intentionally ignored.
    }
    if (unique.size >= 4) break;
  }
  return [...unique];
}

export function normalizeCommentUrl(input: string): string {
  const url = new URL(input);
  if (url.protocol !== "https:" || !["z.wikiwiki.jp", "zawazawa.jp"].includes(url.hostname)) {
    throw new Error("Unsupported URL");
  }
  const match = url.pathname.match(COMMENT_URL);
  if (!match) throw new Error("Not a comment URL");
  return `https://z.wikiwiki.jp/${encodeURIComponent(decodeURIComponent(match[1]))}/topic/${match[2]}/${match[3]}`;
}

function absoluteUrl(value: string | undefined, base: string): string | undefined {
  if (!value) return undefined;
  try {
    return new URL(value, base).href;
  } catch {
    return undefined;
  }
}

export function parseCommentPage(html: string, url: string): CommentPreview {
  const $ = cheerio.load(html);
  const number = new URL(url).pathname.match(/\/(\d+)\/?$/)?.[1] ?? "?";
  const root = $(`#comment-${number}.comment-detail`).first();
  if (!root.length) throw new Error("コメントが見つかりませんでした");

  const bodyNode = root.find(".comment-header-body-container > .body").first();
  if (!bodyNode.length) throw new Error("コメント本文を取得できませんでした");

  const image = bodyNode.find("img").filter((_, element) => !$(element).hasClass("emoji")).first();
  const linkedImage = image.closest("a").attr("href") || image.attr("src");
  bodyNode.find("img").each((_, element) => {
    const image = $(element);
    if (image.attr("alt") && image.hasClass("emoji")) image.replaceWith(image.attr("alt") ?? "");
  });
  bodyNode.find("a").filter((_, element) => {
    const link = $(element);
    return link.text().trim() === "" && link.find("img").length > 0;
  }).each((_, element) => {
    $(element).replaceWith($(element).find("img").first());
  });
  const body = convert(bodyNode.html() ?? "", {
    wordwrap: false,
    preserveNewlines: true,
    selectors: [
      { selector: "a", options: { hideLinkHrefIfSameAsText: true } },
      { selector: "img", format: "skip" },
    ],
  }).replace(/\n{3,}/g, "\n\n").trim();

  const publishedAt = $('meta[property="article:published_time"]').attr("content") || undefined;

  return {
    url,
    number,
    body: body || "（本文なし）",
    publishedAt,
    imageUrl: absoluteUrl(linkedImage, url),
  };
}

export async function fetchComment(url: string): Promise<CommentPreview> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 12_000);
  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "WikiWiki-Discord-Preview/2.0 (+Discord link preview)",
        Accept: "text/html,application/xhtml+xml",
      },
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return parseCommentPage(await response.text(), url);
  } finally {
    clearTimeout(timer);
  }
}
