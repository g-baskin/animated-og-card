import { discordTags, isDiscordbot } from "../lib/og_tags.js";

// Discord gets the animated-image tag set; everyone else gets index.html unchanged.
export async function onRequestGet({ request, next, env }) {
  const res = await next();
  const headers = new Headers(res.headers);
  headers.append("Vary", "User-Agent");
  // Pages marks the dev branch noindex; keep preview bots treating it like production.
  headers.delete("X-Robots-Tag");
  const type = headers.get("Content-Type") || "";
  if (res.status !== 200 || !type.includes("text/html") || !isDiscordbot(request.headers.get("User-Agent"))) {
    return new Response(res.body, { status: res.status, statusText: res.statusText, headers });
  }
  const image = ["webp", "gif", "avif"].includes(env.OG_IMAGE) ? `card.${env.OG_IMAGE}` : "card.webp";
  const body = discordTags(await res.text(), { image });
  headers.delete("Content-Length");
  headers.delete("ETag");
  return new Response(body, { status: 200, headers });
}
