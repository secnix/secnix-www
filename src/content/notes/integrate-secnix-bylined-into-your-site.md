---
title: "Integrate Secnix Bylined Into Your Site: Headless Publishing & Multi-Language SDKs"
description: "How to connect any modern web stack -- Astro, Next.js, Django, FastAPI, Go, Laravel, Rails, or static HTML -- to Secnix Bylined using zero-dependency SDKs, edge-cached content delivery, and HMAC-SHA256 verified webhooks."
pubDate: "2026-12-29"
cat: "web"
tag: "Web & Edge"
author: "Justin Cook"
readingTime: "8 min read"
archived: false
---

Most publishing platforms force an awkward choice: either move your entire domain onto a rigid hosted theme, or maintain a fragile pile of CMS plugins, database migrations, and build-time sync scripts.

Secnix Bylined takes a different approach. Your writing, voice-first SpokenDraft captures, and Roundtable podcasts live in Bylined, while your existing website keeps complete control over its own markup, typography, routing, and theme. Every published article is immediately available through a fast, CORS-enabled Headless Content Delivery API, an RSS 2.0 feed, signed webhooks, and zero-dependency SDKs across every major web language.

In fact, the `/notes/` section you are reading right now is wired up with this exact pattern.

## 1. The Headless Content Delivery Contract

Every SDK talks to the same lightweight HTTP surface:

- `GET /api/content/posts?org=<orgId>&tag=<tag>&limit=20&offset=0&format=both` -- lists published articles newest-first, returning metadata (`id`, `slug`, `title`, `subtitle`, `authorName`, `tags`, `readingTime`, `publishedAt`, `url`) plus sanitized `html` and raw `markdown`.
- `GET /api/content/posts/<slug>?org=<orgId>&format=both` -- fetches a single published article by slug (or returns `404` if missing or still in draft).
- `GET /api/content/feed.xml?org=<orgId>` -- standard RSS 2.0 feed ready for feed readers, aggregators, and podcast/syndication pipelines.
- `POST <your-webhook-url>` -- optional real-time push notification signed with `x-bylined-signature: sha256=<hex>` using HMAC-SHA256 whenever a post is published or updated.

Public published articles require no auth header and return `Cache-Control: public, max-age=60, s-maxage=300` with `Access-Control-Allow-Origin: *`, so both server-side runtimes and browser embeds stay fast without leaking API keys. Pass `Authorization: Bearer bnl_live_...` only when dispatching new drafts, invoking studio endpoints, or querying private org-scoped resources.

## 2. Multi-Language Zero-Dependency SDKs

Each official Bylined SDK uses only the language's standard library or native Web APIs (`fetch`, Web Crypto, `urllib`, `net/http`, `curl`, `Net::HTTP`). Zero transitive dependency trees, zero build friction.

### TypeScript / JavaScript (Astro, Next.js, Remix, Cloudflare Workers, Node 20+)

```ts
import { BylinedClient } from '@secnix/bylined-sdk';

const bylined = new BylinedClient({ orgId: 'your_org_id' });

// List latest published articles
const { posts } = await bylined.listPosts({ limit: 12, format: 'markdown' });

// Render a single article by slug
const post = await bylined.getPost('integrate-secnix-bylined-into-your-site', {
  format: 'html',
});
```

### Python (Django, FastAPI, Flask)

```python
from bylined import BylinedClient

client = BylinedClient(org_id="your_org_id")
posts = client.list_posts(limit=12, fmt="markdown")
post = client.get_post("integrate-secnix-bylined-into-your-site", fmt="html")
```

### Go (`net/http`, Gin, Echo, Chi)

```go
client := bylined.NewClient("", "", "your_org_id")
res, err := client.ListPosts(ctx, bylined.ListPostsOptions{
    Limit:  12,
    Format: "markdown",
})
post, err := client.GetPost(ctx, "integrate-secnix-bylined-into-your-site", "", "html")
```

### PHP (Laravel, Symfony, WordPress)

```php
$client = new \Secnix\Bylined\BylinedClient(orgId: 'your_org_id');
$posts = $client->listPosts(limit: 12, format: 'markdown');
$post = $client->getPost('integrate-secnix-bylined-into-your-site', format: 'html');
```

### Ruby (Rails, Sinatra)

```ruby
client = Bylined::Client.new(org_id: "your_org_id")
posts = client.list_posts(limit: 12, format: "markdown")
post = client.get_post("integrate-secnix-bylined-into-your-site", format: "html")
```

### Plain HTML / Any CMS (Zero Build Step)

If your site runs on plain HTML, Webflow, Squarespace, or a legacy CMS, drop in the `<bylined-feed>` custom Web Component. It isolates its layout in Shadow DOM and inherits your site's typography and colors via CSS custom properties (`--bylined-accent`, `--bylined-surface`, `--bylined-border`):

```html
<script type="module" src="/embed/bylined-embed.js"></script>
<bylined-feed org="your_org_id" limit="6" link-base="/notes/"></bylined-feed>
```

## 3. How `secnix.com/notes/` Runs Hybrid Live + Archive

Many engineering sites already have years of Markdown or static posts committed in Git. You do not need to migrate your entire archive on day one to adopt Bylined.

On `secnix.com/notes/`, we run a hybrid pattern:

1. **Local Archive**: Historical 2018--2019 Engineering Titbits and core reference essays live as Markdown files in the site's Astro Content Collection.
2. **Live Bylined Feed**: On request (edge-cached for 5 minutes with a strict 2.5-second `AbortController` timeout), `/notes/` calls `bylined.listPosts()` and merges newly published Bylined posts into the same grid, deduplicating by slug and sorting newest-first.
3. **Dynamic Slug Resolution**: `/notes/[slug]/` checks the local collection first and falls back to `bylined.getPost(slug, { format: 'html' })`, rendering live Bylined posts inside the exact same editorial layout with zero rebuild or redeploy required.
4. **Resilience by Default**: If the upstream request ever times out, the page still renders the full local archive cleanly with zero 5xx errors.

## 4. Verifying Signed Webhooks (HMAC-SHA256)

When you configure Bylined's **Signed Webhook** publishing target (for example, to trigger cache invalidation, search re-indexing, or an audit log), every `POST` request carries an `x-bylined-signature: sha256=<hex>` header computed over the raw request body.

Always verify the raw request bytes in constant time before parsing JSON:

```ts
import { verifyBylinedWebhookSignature } from '@secnix/bylined-sdk';

export async function POST({ request, env }) {
  const rawBody = await request.text();
  const valid = await verifyBylinedWebhookSignature({
    rawBody,
    signatureHeader: request.headers.get('x-bylined-signature'),
    signingSecret: env.BYLINED_WEBHOOK_SECRET,
  });

  if (!valid) {
    return new Response('Invalid signature', { status: 401 });
  }

  const event = JSON.parse(rawBody);
  // Purge edge cache or index event.slug here
  return Response.json({ ok: true, slug: event.slug });
}
```

The Python (`verify_webhook_signature`), Go (`VerifyWebhookSignature`), PHP (`BylinedClient::verifyWebhookSignature`), and Ruby (`Bylined.verify_webhook_signature`) SDKs all ship the same constant-time HMAC-SHA256 helper out of the box.

## 5. Choosing Between Push and Pull

Bylined supports both integration models so you can match your existing infrastructure:

| Model | Best For | How It Works |
|---|---|---|
| **Headless Pull (SDK / API)** | Dynamic sites, Cloudflare Workers, Next.js, Django, Rails | Fetch via `BylinedClient` with edge caching (`s-maxage=300`); zero rebuilds when publishing. |
| **GitHub Repo Push** | Strictly static sites (Astro static, Hugo, Jekyll, Eleventy) | Bylined commits Markdown with frontmatter straight to your repo and triggers CI. |
| **Signed Webhook + Cache Purge** | High-traffic edge sites needing instant invalidation | Combine Headless Pull with `/api/bylined/webhook` to purge cached routes the second an article goes live. |

Your website stays yours -- fast, portable, and decoupled -- while Bylined handles the voice-to-editorial workflow behind the scenes.
