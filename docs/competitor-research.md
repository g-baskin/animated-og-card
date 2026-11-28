# Animated Link Preview Cards — Competitor & Landscape Research

_Prepared 2026-11-28 for the `g-baskin/animated-og-card` project. Intended as a handoff brief for a coding agent._

---

## 1. TL;DR

- **The technique is not new.** Making link previews move is done with standard Open Graph tags: `og:image` (still or animated) + `og:video` (direct MP4). Several developers shipped this on their own sites in Oct 2026, often with AI coding agents.
- **Only a few apps actually animate.** iMessage and Discord reliably play `og:video`. Telegram plays it (reportedly as a looping GIF). Slack is contested. X, Facebook, LinkedIn, WhatsApp, Android Google Messages, Signal and Bluesky show a still image.
- **The competition is thin and fragmented:**
  - one open-source agent skill (`og-video-preview`) that animates an existing OG image
  - one paid API with a recording feature (HTML/CSS to Image)
  - one free GIF proxy (GifNail)
  - general template/video APIs (Bannerbear, Placid, Orshot, Templated, Creatomate)
- **Nobody targets character/sprite animation** (16/32-bit pixel characters, mascots, game-style loops), and nobody offers a non-developer "upload sprite → get a hosted living link" flow. That is the open gap.
- **Two bugs in our current kit, found during research** (see §6): Discord requires `og:type` = `video`/`video.*` (or `twitter:card` = `player`) before it plays `og:video`; and Apple needs byte-range (`206 Partial Content`) support from the host.

---

## 2. How animated previews work (technical ground truth)

### 2.1 The mechanism

Link preview "unfurlers" (also called microbrowsers) fetch the raw HTML, read the `<head>` meta tags, and download the referenced assets. They do not run JavaScript. Two ways to get motion:

1. **Animated image in `og:image`**: GIF, animated WebP, APNG or AVIF. Most platforms use only frame 0.
2. **Video in `og:video`**: a direct link to a downloadable MP4/WebM/MOV file, not an HTML player page.

A still `og:image` is always required: it's the poster for video and the fallback for every app that won't animate.

### 2.2 Apple Messages (iMessage) — TN3156 (official)

Source: Apple TN3156 "Create rich previews for Messages" (formerly TN2444).

- If the preview finds `og:video` or `twitter:player:stream` pointing at a **downloadable, playable media asset (e.g., MPEG-4)**, it **downloads the video and plays it automatically**.
- Streamed-only video (HLS) needs a tap. **Videos that require embedding HTML will not play inline.**
- Does **not** run JavaScript or follow `<meta>` redirects (server redirects OK).
- Main page ≤ **1 MB**. **Total associated resources (icons, images, video) ≤ 10 MB.**
- Images ≥ **900 px wide**; < 150 px may be shown as an icon. Square icon ≥ 108 px.
- Apple advises **avoiding text inside preview images** (it may render too small); use `og:title` instead.
- Byte-range: Apple's players need `206 Partial Content` for Range requests. If a host returns `200`, iMessage **silently falls back to the still** (reported by the og-video-preview project; HTML/CSS to Image also says Apple requires byte-range support).
- Animated GIF in `og:image`: older developer reports say iMessage shows only the first frame. Use `og:video`.

### 2.3 Discord (official docs)

Source: docs.discord.com/developers/link-previews/overview

- `og:image` formats: png, gif, jpg/jpeg, webp, avif. Discord's engineering blog confirms animated WebP/AVIF are supported in embeds; third-party guides say animated GIF plays.
- `og:video` formats: **mp4, webm, mov** (`video/mp4`, `video/webm`, `video/quicktime`). Must be a direct HTTPS file.
- **Must set `og:type` to `video` or `video.*`, OR `twitter:card` to `player`.** ← our kit currently uses `og:type=website` (bug).
- `og:image` is required as the preview frame.
- If the video can't be measured and has no declared dimensions, it's dropped and the card falls back to a plain link.
- Limits: response ≤ 50 MB; total fetch time incl. measuring media ≤ **10 s**; ≤ 5 redirects; URL ≤ 2,048 chars; title 70 bytes; description 350 bytes; up to 4 images (multiple `og:image` = gallery).
- **Caches previews ~30 minutes**; bust with `?v=2`.
- Tools: **Embed Debugger** at discord.com/developers/embeds. Discord also has a newer "component embeds" option (`<script id="discord:component-embed" type="application/json">`) for custom previews (worth exploring).

### 2.4 Platform matrix (best available evidence)

| Platform | Animated `og:image` | `og:video` MP4 | Confidence / notes |
|---|---|---|---|
| iMessage (iOS/macOS) | First frame only | **Autoplays, muted, loops** | High (Apple docs). Needs byte-range 206. |
| Discord | **Animates** (GIF/WebP/AVIF) | **Inline player** | High (Discord docs). Needs `og:type=video.*`. |
| Telegram | ? | Plays (as looping GIF) | Medium (og-video-preview README, shengji PR). |
| Slack | First frame | **Conflicting** | Shengji PR says it plays; og-video-preview README says still only. Test. |
| X / Twitter | First frame only | Poster only (inline video needs whitelisted player card) | High (X docs via Bannerbear). |
| Facebook / Messenger | Still (docs ask for non-animated) | Still | High for images. |
| LinkedIn | Still | Still | Medium (og-video-preview README). |
| WhatsApp | Still | Still | Medium. |
| Android Google Messages (RCS/SMS) | Likely still | Likely still | Low; no source found. Test. |
| Signal, Bluesky, Mastodon, Matrix | Still | Still | Medium (og-video-preview README). |

**Design rule that follows:** frame 0 must be a complete, good-looking card on its own. og-video-preview goes further and makes frame 0 **pixel-identical** to the approved still.

---

## 3. Competitors & adjacent products

### 3.1 `hubeiqiao/og-video-preview` — closest direct competitor

- **What:** MIT-licensed **agent skill** for Claude Code, Codex, Cursor and other Agent Skills hosts. It turns an existing approved OG image into a seamless looping `og:video`.
- **Pipeline:**
  - `suggest_layers.py` classifies elements (headline, logo, photo…)
  - `make_plate.py` refills the background and cuts out each element
  - `from-image.html` is the motion engine
  - Playwright renders frames at 60 fps
  - `check_frame0.py` / `check_loop.py` verify the output
  - `encode.sh` encodes the MP4/JPEG
  - `check_live.sh` checks the deployed site
- **Tools:** Python (Playwright, Pillow, OpenCV, NumPy), Chrome, ffmpeg/ffprobe, optional Tesseract.
- **Outputs:** 4 s loop, 60 fps, MP4 ≤ 2 MB, frame-0 JPEG ≤ 180 KB.
- **Includes:** `worker/range-worker.js` to fix byte-range on Cloudflare Workers.
- **Eval:** claims 104/104 real OG images pass automated checks.
- **Traction:** ~3 stars at time of capture, so very early.
- **Install:** `npx skills add hubeiqiao/og-video-preview` or as a Claude Code plugin.
- **Strengths:** frame-0 guarantee, loop checks, live-server verification, range fix.
- **Weaknesses / gap vs us:** motion comes from animating the existing layout (slide/fade of text and logos), not from **characters**; needs an existing OG image; developer-only (agent required).
- **Takeaway:** borrow the frame-0 check, loop check, size budgets, range worker and live check (MIT, attribute).

### 3.2 HTML/CSS to Image (htmlcsstoimage.com) — paid API with "Recordings"

- Records HTML/CSS animations to **MP4, WebM or GIF** (also "HTML/CSS to Video"). Published two how-to guides in Nov 2026 on animated social previews and `og:video`.
- Workflow: design the card in HTML/CSS; gate the animation behind a class; record the MP4; render the same HTML as a still.
- Recommended specs: 3–5 s, H.264 8-bit 4:2:0, no audio, 1200×630, stay well under Apple's 10 MB.
- Pricing: 50 free images/month advertised; recording pricing not published on the pages reviewed.
- **Takeaway:** an established vendor is now marketing this use case, which validates demand. Their product is "bring your HTML", not "bring your character".

### 3.3 GifNail (gifnail.com) — free animated GIF OG proxy

- Paste a public GIF URL, get a proxied image URL for `og:image`. It "detects each platform's crawler and serves the optimal content type".
- Cloudflare Workers, free, no signup. 5 MB hard limit, < 600 KB recommended. 24 h edge cache. Operator unnamed.
- **Takeaway:** shows people want "make my preview a GIF". It's thin: no creation tools, no `og:video`, so no iMessage motion.

### 3.4 Template/video generation APIs (adjacent, not focused)

| Product | Relevant capability | Pricing signal | Gap |
|---|---|---|---|
| **Bannerbear** | Image/video/animated GIF API from templates; animation API with keyframes, Lottie layers; OG templates | Paid; free tools | General marketing automation, not link-preview-specific |
| **Placid** | REST video API; per-layer enter/active/exit animations; OG image templates | From ~$19/mo (500 credits); video costs more credits | Same |
| **Orshot** | Placid alternative with a video timeline editor | Free 100 credits/mo | Same |
| **Templated.io** | Video automation API; Canva import | Credit-based | Same |
| **Creatomate** | Video/image automation API | Paid | Same |

None of them packages the "living link" outcome: correct meta tags, a range-capable host, per-platform fallbacks and validation.

### 3.5 Static OG generators (not competitors for motion)

Vercel `@vercel/og` / **Satori**, SavvyCal `og-image`, OGPix, opengraph.xyz, `nuxt-og-image`, `og-images-generator` and many more. They all make still PNG/JPEG. Useful for the poster frame, not for animation.

### 3.6 Preview/debug tools

- **Discord Embed Debugger** (official).
- opengraph.xyz, Bannerbear X/Twitter preview tool, linkpreview.dev, screenshotapi.to, imagetoolhub: previews/validators, mostly static.
- None of them simulate animation per platform. **A tester that shows "this moves in iMessage/Discord, still elsewhere" would be a useful feature.**

### 3.7 DIY implementations (market signal)

Recent public repos added animated previews by hand (all Oct 2026):

- **jerryyyu/shengji #1148:**
  - code-rendered clip using GSAP + the app's own CSS
  - 1200×630, 60 fps, 9.2 s, 509 KB MP4 + 67 KB JPEG poster
  - claims iMessage, Discord, Slack and Telegram play it; X shows the poster
- **coreyhaines31/fuelgauge #62/#63** and **midnightoil #139:**
  - Remotion-rendered 5–6 s loops
  - notes iMessage and Discord autoplay; still for X/LinkedIn/Slack
  - built with Claude Code
- **educlopez/smoothui #193/#194:** GIF `og:image` + MP4 `og:video` + static poster for X.
- **leomosley/mosly.space #3:** generates four looping 1200×630 GIFs < 5 MB from the site's own renderer at deploy time.

Signal: developers want this and are spending agent time rebuilding the same pipeline. Nobody has made it one command or one click.

---

## 4. Rendering engine options for our project

| Option | Fit | Licence / cost | Notes |
|---|---|---|---|
| **Pillow + ffmpeg** (current kit) | Sprites, pixel art | Free | Simplest; nearest-neighbour scaling keeps pixels crisp. |
| **Playwright + HTML/CSS/canvas** | Any web-drawable scene | Free | What og-video-preview and shengji use; deterministic if the animation is time-driven. |
| **Remotion** (React → MP4) | Rich motion, text, Lottie | Free for individuals and companies ≤ 3 people (commercial OK); Company License for 4+; "Automators" option $0.01/render, $100/mo minimum; Creators option $25/seat/mo | Watch the licence if this becomes a hosted service for a larger company. |
| **Aseprite / LibreSprite CLI** | Exporting user sprite sheets | Aseprite paid (source-available); LibreSprite free | Batch-export frames from `.ase` files. |
| **Lottie** | Vector mascot animation | Free | Can be rendered via Playwright or Remotion. |

---

## 5. Gap analysis & positioning

**Unserved needs:**

1. **Character-first animation.** Walk cycles, flapping birds, idle bobs and 16/32-bit sprites moving across a card, not just sliding text.
2. **Non-developer flow:** upload a sprite sheet or GIF → pick a motion path → get hosted assets + copy-paste tags, or a hosted share page.
3. **Repo sharing.** GitHub's own repo cards are static and can't be changed. A hosted "share page" per repo (e.g. `name.yourdomain/repo` that links on to GitHub) gives repos a living card.
4. **Honest per-platform preview/testing:** show exactly where it will move vs. stay still.
5. **Correct hosting by default:** byte-range 206, HTTPS, correct MIME types, cache-busted filenames.

**Competitive threats:**

- og-video-preview is free, MIT and agent-native. Any developer with an AI coding agent can get "good enough" motion.
- Template APIs could add an "animated OG" preset quickly.
- Platforms change rules (e.g. Slack); this is an unstable foundation.

**Realistic positioning:** best as an open-source tool or a fun feature/lead magnet (e.g. inside Venture Probe or other launch tooling) rather than a standalone paid SaaS. If monetized: free sprite-to-card generator + paid hosted share pages (custom domain, analytics on unfurls/clicks).

---

## 6. Action items for the coding agent

### Fix now (bugs in current kit)

1. **`index.html`:** set `<meta property="og:type" content="video.other">`, because Discord requires `og:type` `video`/`video.*` (or `twitter:card=player`) to play `og:video`. Keep `twitter:card=summary_large_image` so X shows the still.
2. **Byte-range:** the README should note iMessage needs `206 Partial Content`. Test the chosen host with `curl -sI -H "Range: bytes=0-1" URL` and expect `HTTP 206`. If the host returns 200, add a Cloudflare Worker like og-video-preview's `worker/range-worker.js` (MIT, attribute).
3. **Size budgets:**
   - MP4 ≤ 2 MB
   - poster ≤ 200 KB
   - animated WebP: currently 1.3 MB; reduce quality, frame count or palette (target < 600 KB)
   - total under Apple's 10 MB
4. **Add `og:site_name`** and keep `og:title` free of branding (Apple guidance).

### Improve

5. **Frame-0 check:** assert that frame 0 of the MP4 matches `card.png` (pixel diff), as og-video-preview does.
6. **Seamless loop check:** compare the first and last frames; the motion path is already sine-based, so check the delta.
7. **`check_live.sh`:** fetch the live page as each crawler UA, then verify the tags, the 206 response, content types and sizes.
8. **Sprite input:**
   - accept a sprite sheet (grid) + frame size, not only numbered PNGs
   - optional motion presets: patrol (back-and-forth), hop, fly-bob, idle
9. **Config file:** `card.config.json` (title, subtitle, colours, sprite path, motion preset, fps, duration, BASE_URL) so the build is one command and per-repo.
10. **Deploy target:** a Cloudflare Pages/Workers template (free with private repos; range fix built in). GitHub Pages on a private repo needs a paid plan.
11. **Apple text guidance:** consider a variant with less text in the image (title in `og:title` instead) and compare readability on a phone.
12. **Test matrix doc:** iMessage (iOS + macOS), Discord desktop + mobile, Slack, Telegram, X, Facebook Messenger, WhatsApp, Android Google Messages. Record moves/still per platform, because Slack and Android are unverified.

### Later / product ideas

13. Web UI: drag in a sprite → live preview of a fake iMessage/Discord bubble → download a zip or publish a hosted share page.
14. Explore Discord "component embeds" for richer Discord previews.
15. Analytics: count unfurl fetches per platform (crawler UA logging) to show users where their link was shared.

---

## 7. Sources

- Apple TN3156, Create rich previews for Messages: https://developer.apple.com/documentation/technotes/tn3156-create-rich-previews-for-messages
- Apple TN2444 (archived original): https://developer.apple.com/library/archive/technotes/tn2444/_index.html
- Apple dev forum, iMessage shows GIF first frame only: https://developer.apple.com/forums/thread/54931
- Discord link previews docs: https://docs.discord.com/developers/link-previews/overview
- Discord component embeds: https://docs.discord.com/developers/link-previews/component-embeds
- Discord blog, animated WebP/AVIF: https://discord.com/blog/modern-image-formats-at-discord-supporting-webp-and-avif
- og-video-preview: https://github.com/hubeiqiao/og-video-preview
- HTML/CSS to Image, animated social preview: https://htmlcsstoimage.com/blog/create-animated-social-preview
- HTML/CSS to Image, og:video guide: https://htmlcsstoimage.com/blog/add-open-graph-video
- GifNail: https://gifnail.com/
- Bannerbear X/Twitter card tool (first-frame GIF note): https://www.bannerbear.com/tools/twitter-card-preview-tool/
- Bannerbear vs Placid (2026): https://www.bannerbear.com/blog/bannerbear-vs-placid/
- Placid video API: https://placid.app/solutions/video-generation-api
- Orshot vs Placid: https://orshot.com/blog/placid-api-alternative
- Remotion pricing: https://www.remotion.dev/docs/license/pricing
- Remotion license FAQ: https://www.remotion.dev/docs/license/faq
- shengji PR #1148: https://github.com/jerryyyu/shengji/pull/1148
- fuelgauge PR #63: https://github.com/coreyhaines31/fuelgauge/pull/63
- midnightoil issue #139: https://github.com/coreyhaines31/midnightoil/issues/139
- smoothui PR #194: https://github.com/educlopez/smoothui/pull/194
- mosly.space PR #3: https://github.com/leomosley/mosly.space/pull/3
- ctrl.blog OGP image format support: https://ctrl.blog/entry/webp-ogp.html
- SavvyCal og-image: https://github.com/svycal/og-image

_Unverified: Android Google Messages behaviour; Slack `og:video` behaviour (sources conflict); Placid/HCTI exact current pricing. Verify by testing and checking live pricing pages._
