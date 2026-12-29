---
title: "Integrate Secnix Bylined Into Your Site: Headless Publishing & Multi-Language SDKs"
description: "How to connect any modern web stack -- Astro, Next.js, Django, FastAPI, Go, Laravel, Rails, or static HTML -- to Secnix Bylined using publication-scoped Content Delivery Keys, zero-dependency SDKs, and fail-closed HMAC-SHA256 webhooks."
pubDate: "2026-12-29"
cat: "web"
tag: "Web & Edge"
author: "Justin Cook"
readingTime: "8 min read"
archived: false
---

Most publishing platforms force an awkward choice: either move your entire domain onto a rigid hosted theme, or maintain a fragile pile of CMS plugins, database migrations, and build-time sync scripts.

Secnix Bylined takes a different approach. Your writing, voice-first SpokenDraft captures, and Roundtable podcasts live in Bylined, while your existing website keeps complete control over its own markup, typography, routing, and theme. Every published article is served through an authenticated, tenant-isolated Headless Content Delivery API, an authenticated RSS 2.0 feed, signed webhooks, and zero-dependency SDKs across every major web language.

In fact, the `/notes/` section you are reading right now is wired up with this exact pattern.

## 1. Publication-Scoped Authentication & Tenant Isolation

When multiple teams and individual creators publish both personal and corporate blogs on the same platform, there is zero room for cross-tenant leakage or a website accidentally pulling the wrong feed.

Bylined enforces strict authentication on both the **publish** side and the **content delivery** side:

- **Dedicated Content Delivery Keys (`bnl_pub_...`)**: Every headless read requires a read-only Content Delivery Key minted via `POST /api/content/keys` (Admin or Owner org role required). Only the SHA-256 hash is stored in D1.
- **Cryptographic Publication Binding**: Each `bnl_pub_...` key is bound on the server to **exactly one `(org_id, publication_id)`** channel (for example, `secnix-notes` versus `personal`). Client-supplied `?org=` parameters are never trusted; the server derives the tenant and publication exclusively from the verified key hash.
- **Origin Locking for Browser Embeds**: Content Delivery Keys accept an optional `allowedOrigins` allowlist so browser `<bylined-feed>` tokens can only be used from your own domain.
- **RBAC-Enforced Publishing**: Every publish call (whether via browser session or `bnl_live_...` Studio API key) is verified against `org_memberships` (`editor`, `admin`, or `owner` required) and targets an explicit `publicationId`.

Every SDK talks to the same authenticated HTTP surface:

- `GET /api/content/posts?tag=<tag>&limit=20&offset=0&format=both` (`Authorization: Bearer bnl_pub_...`) -- lists published articles for the key's bound publication, returning metadata (`id`, `orgId`, `publicationId`, `slug`, `title`, `subtitle`, `authorName`, `tags`, `readingTime`, `publishedAt`, `url`) plus sanitized `html` and raw `markdown`.
- `GET /api/content/posts/<slug>?format=both` (`Authorization: Bearer bnl_pub_...`) -- fetches a single published article by slug from that exact publication (returning `404` if missing, draft, or in another publication).
- `GET /api/content/feed.xml?token=bnl_pub_...` -- authenticated RSS 2.0 feed scoped strictly to the key's bound publication.
- `POST <your-webhook-url>` -- optional real-time push notification signed with `x-bylined-signature: sha256=<hex>` using HMAC-SHA256 whenever a post is published or updated.

## 2. Multi-Language Zero-Dependency SDKs

Each official Bylined SDK uses only the language's standard library or native Web APIs (`fetch`, Web Crypto, `urllib`, `net/http`, `file_get_contents`, `Net::HTTP`). Zero transitive dependency trees, zero build friction.

### TypeScript / JavaScript (Astro, Next.js, Remix, Cloudflare Workers, Node 20+)

```ts
import { BylinedClient } from '@secnix/bylined-sdk';

const bylined = new BylinedClient({
  contentKey: process.env.BYLINED_CONTENT_KEY, // bnl_pub_...
});

// List latest published articles for this publication
const { posts } = await bylined.listPosts({ limit: 12, format: 'markdown' });

// Render a single article by slug
const post = await bylined.getPost('integrate-secnix-bylined-into-your-site', {
  format: 'html',
});
```

### Python (Django, FastAPI, Flask)

```python
import os
from bylined import BylinedClient

client = BylinedClient(content_key=os.environ["BYLINED_CONTENT_KEY"])
posts = client.list_posts(limit=12, fmt="markdown")
post = client.get_post("integrate-secnix-bylined-into-your-site", fmt="html")
```

### Go (`net/http`, Gin, Echo, Chi)

```go
client := bylined.NewClient("", os.Getenv("BYLINED_CONTENT_KEY"), "")
res, err := client.ListPosts(ctx, bylined.ListPostsOptions{
    Limit:  12,
    Format: "markdown",
})
post, err := client.GetPost(ctx, "integrate-secnix-bylined-into-your-site", "html")
```

### PHP (Laravel, Symfony, WordPress)

```php
$client = new \Secnix\Bylined\BylinedClient(contentKey: getenv('BYLINED_CONTENT_KEY'));
$posts = $client->listPosts(limit: 12, format: 'markdown');
$post = $client->getPost('integrate-secnix-bylined-into-your-site', format: 'html');
```

### Ruby (Rails, Sinatra)

```ruby
client = Bylined::Client.new(content_key: ENV.fetch("BYLINED_CONTENT_KEY"))
posts = client.list_posts(limit: 12, format: "markdown")
post = client.get_post("integrate-secnix-bylined-into-your-site", format: "html")
```

### Plain HTML / Any CMS (Zero Build Step)

If your site runs on plain HTML, Webflow, Squarespace, or a legacy CMS, drop in the `<bylined-feed>` custom Web Component with an origin-locked `bnl_pub_...` key. It isolates its layout in Shadow DOM and inherits your site's typography and colors via CSS custom properties (`--bylined-accent`, `--bylined-surface`, `--bylined-border`):

```html
<script type="module" src="/embed/bylined-embed.js"></script>
<bylined-feed token="bnl_pub_YOUR_ORIGIN_LOCKED_KEY" limit="6" link-base="/notes/"></bylined-feed>
```

## 3. How `secnix.com/notes/` Runs Hybrid Live + Archive

Many engineering sites already have years of Markdown or static posts committed in Git. You do not need to migrate your entire archive on day one to adopt Bylined.

On `secnix.com/notes/`, we run a fail-closed hybrid pattern:

1. **Local Archive**: Historical 2018--2019 Engineering Titbits and core reference essays live as Markdown files in the site's Astro Content Collection.
2. **Authenticated Live Feed**: When the Cloudflare Worker secret `BYLINED_CONTENT_KEY` (`bnl_pub_...`) is configured, `/notes/` calls `bylined.listPosts()` (with a strict 2.5-second `AbortController` timeout) and merges newly published posts from the bound publication into the grid, deduplicating by slug and sorting newest-first. If the key is unset, no upstream call is attempted.
3. **Dynamic Slug Resolution**: `/notes/[slug]/` checks the local collection first and falls back to `bylined.getPost(slug, { format: 'html' })`, rendering live Bylined posts inside the exact same editorial layout with zero rebuild or redeploy required.
4. **Resilience by Default**: If the upstream request ever times out, the page still renders the full local archive cleanly with zero 5xx errors.

## 4. Fail-Closed Webhook Verification (HMAC-SHA256)

When you configure Bylined's **Signed Webhook** publishing target (for example, to trigger cache invalidation, search re-indexing, or an audit log), every `POST` request carries an `x-bylined-signature: sha256=<hex>` header computed over the raw request body.

Always fail closed when the signing secret is unconfigured (`503`) and verify the raw request bytes in constant time before parsing JSON (`401`):

```ts
import { verifyBylinedWebhookSignature } from '@secnix/bylined-sdk';

export async function POST({ request, env }) {
  if (!env.BYLINED_WEBHOOK_SECRET) {
    return new Response('Webhook secret not configured', { status: 503 });
  }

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
| **Headless Pull (Authenticated SDK)** | Dynamic sites, Cloudflare Workers, Next.js, Django, Rails | Fetch via `BylinedClient({ contentKey })` scoped to one `(org_id, publication_id)`; zero rebuilds when publishing. |
| **GitHub Repo Push** | Strictly static sites (Astro static, Hugo, Jekyll, Eleventy) | Bylined commits Markdown with frontmatter straight to your repo and triggers CI. |
| **Signed Webhook + Cache Purge** | High-traffic edge sites needing instant invalidation | Combine Headless Pull with `/api/bylined/webhook` to purge cached routes the second an article goes live. |

Your website stays yours -- fast, portable, and cryptographically isolated -- while Bylined handles the voice-to-editorial workflow behind the scenes.
