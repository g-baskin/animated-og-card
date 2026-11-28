# Pricing Strategy — Animated Link Cards

_Drafted 2026-11-28. See `competitor-research.md` for the market context behind these numbers._

## Positioning

- This is **not a blue ocean**. It's an **open niche**: nobody owns the easy, character-first version (sprites, mascots, 16/32-bit loops). But free options exist:
  - `og-video-preview` (MIT agent skill)
  - GifNail (free GIF proxy)
- Developers with AI agents can build it themselves in an afternoon.
- So the product sells **convenience and fun to non-developers**, priced as an **impulse buy**: cheap enough that nobody comparison-shops.

## Tiers

| Tier | Price | What's included | Purpose |
|---|---|---|---|
| **Free** | $0 | Build an animated card, live preview (fake iMessage/Discord bubbles), watermarked download | Acquisition. Every shared link advertises the product. |
| **Single Card** | **$9 one-time** | No watermark; full asset pack (MP4, animated WebP/GIF, still PNG, copy-paste meta tags) for one card | Impulse purchase, the "sure, why not" price |
| **Unlimited** | **$29 one-time** | Unlimited cards, all motion presets, custom sprite uploads | Upsell anchor; makes $9 → $29 feel like a deal for multi-repo/multi-launch users |
| **Hosted Links** (add-on) | **$5/month** | We host the share page + assets with iMessage/Discord fixes done (byte-range 206, correct `og:type`), custom domain, unfurl analytics (which platforms fetched the link) | The only real ongoing value, so the only recurring charge |

## Why these numbers

- **Under $10 avoids comparison shopping.**
- **Competitor anchors:**
  - free but technical: og-video-preview, GifNail
  - ~$19/mo, general-purpose: Placid, Bannerbear
- One-time prices match buyer expectations for a fun or cosmetic tool. A monthly fee for a single animated card would feel like a ripoff.
- Recurring revenue is tied to hosting, where the cost and value actually recur.

## Target impulse buyers

- Indie hackers launching on Product Hunt / Hacker News / X
- Discord community owners and server admins (**Discord is the sweet spot**, because animation works best there)
- Streamers and creators sharing links in group chats
- Game devs sharing itch.io / Steam / demo pages (pixel sprites fit naturally)
- Open-source maintainers wanting a "living" share card for a repo (via the hosted share page, since GitHub's own repo cards are static)

## Must-have honesty on the landing page

State clearly: **"Moves in iMessage and Discord (and Telegram). Shows a still image on X, Facebook, LinkedIn, WhatsApp and most Android texting."** Design frame 0 to look great on its own. This prevents refund requests.

## Experiments to run

1. **$9 vs $12** for Single Card. Test whether the higher price hurts conversion.
2. **$29 vs $39** for Unlimited.
3. Watermark style: corner badge vs "Made with ___" end frame.
4. Bundle: $29 Unlimited + first 3 months Hosted Links free → measures conversion to recurring.
5. Track the share-driven funnel: free-tier watermark clicks → signups → purchases.

## Possible fit

- Standalone microproduct / lead magnet, or
- A feature inside existing launch tooling (e.g. Venture Probe, Ship.it), as a "make your launch link come alive" add-on.
