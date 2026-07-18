import express from "express";
import {
  Client,
  EmbedBuilder,
  Events,
  GatewayIntentBits,
  type Message,
} from "discord.js";
import { fetchComment, findCommentUrls, type CommentPreview } from "./comment.js";

const token = process.env.BOT_TOKEN;
if (!token) throw new Error("BOT_TOKEN environment variable is required");

const cache = new Map<string, { expiresAt: number; preview: CommentPreview }>();
const CACHE_TTL = 5 * 60 * 1000;

async function getPreview(url: string): Promise<CommentPreview> {
  const cached = cache.get(url);
  if (cached && cached.expiresAt > Date.now()) return cached.preview;
  const preview = await fetchComment(url);
  cache.set(url, { expiresAt: Date.now() + CACHE_TTL, preview });
  return preview;
}

function createEmbed(preview: CommentPreview): EmbedBuilder {
  const embed = new EmbedBuilder()
    .setColor(0x5b8def)
    .setURL(preview.url)
    .setDescription(preview.body.slice(0, 4096))
    .setFooter({ text: `z.wikiwiki.jp • #${preview.number}` });
  if (preview.publishedAt) embed.setTimestamp(new Date(preview.publishedAt));
  if (preview.imageUrl) embed.setImage(preview.imageUrl);
  return embed;
}

async function handleMessage(message: Message): Promise<void> {
  if (message.author.bot || !message.inGuild()) return;
  const urls = findCommentUrls(message.content);
  if (!urls.length) return;

  try {
    const previews = await Promise.all(urls.map(getPreview));
    await message.reply({
      embeds: previews.map(createEmbed),
      allowedMentions: { repliedUser: false },
    });
  } catch (error) {
    console.error("Preview failed", error);
    await message.react("⚠️").catch(() => undefined);
  }
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Discord connected as ${readyClient.user.tag}`);
});
client.on(Events.MessageCreate, (message) => void handleMessage(message));
client.on(Events.Error, (error) => console.error("Discord client error", error));

const app = express();
app.get("/", (_request, response) => response.status(200).send("WikiWiki Preview Bot: OK"));
app.get("/health", (_request, response) => response.status(client.isReady() ? 200 : 503).json({
  ok: client.isReady(),
  discord: client.isReady() ? "connected" : "connecting",
}));

const port = Number(process.env.PORT || 8080);
app.listen(port, "0.0.0.0", () => console.log(`Health server listening on ${port}`));
await client.login(token);
