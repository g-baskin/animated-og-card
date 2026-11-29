// Discord only animates og:image when no og:video is present, so it gets the image tag set.
const VIDEO_META = /^[ \t]*<meta\s+property="og:video[^"]*"\s+content="[^"]*"\s*\/?>[ \t]*\r?\n?/gim;
const VIDEO_COMMENT = /^[ \t]*<!--\s*Video:[^>]*-->[ \t]*\r?\n?/gim;

function swapImage(html, key, attr, image) {
  const re = new RegExp(`(<meta\\s+${attr}="${key}"\\s+content=")([^"]*)(")`, "i");
  return html.replace(re, (_, a, url, z) => a + url.replace(/card\.(png|webp|gif|avif)$/, image) + z);
}

export function discordTags(html, { image = "card.webp" } = {}) {
  if (!/^card\.(webp|gif|avif|png)$/.test(image)) throw new Error(`bad image: ${image}`);
  let out = html.replace(VIDEO_META, "").replace(VIDEO_COMMENT, "");
  out = out.replace(/\n[ \t]*\n(?:[ \t]*\n)+/g, "\n\n");
  out = out.replace(/(<meta\s+property="og:type"\s+content=")[^"]*(")/i, "$1website$2");
  out = swapImage(out, "og:image", "property", image);
  out = swapImage(out, "twitter:image", "name", image);
  return out;
}

export function isDiscordbot(userAgent) {
  return /Discordbot/i.test(userAgent || "");
}
