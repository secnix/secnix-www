---
title: "Integrate Secnix Bylined Into Your Site: Headless Publishing & Multi-Language SDKs"
description: "How to connect any modern web stack -- Astro, Next.js, Django, FastAPI, Go, Laravel, Rails, or static HTML -- to Secnix Bylined using publication-scoped Content Delivery Keys, RBAC-enforced publishing, zero-dependency SDKs, and fail-closed HMAC-SHA256 webhooks."
pubDate: "2026-12-29"
cat: "web"
tag: "Web & Edge"
author: "Justin Cook"
readingTime: "10 min read"
archived: false
---

Most publishing platforms force an awkward choice: either move your entire domain onto a rigid hosted theme, or maintain a fragile pile of CMS plugins, database migrations, and build-time sync scripts.

Secnix Bylined takes a different approach. Your writing, voice-first SpokenDraft captures, and Roundtable podcasts live in Bylined, while your existing website keeps complete control over its own markup, typography, routing, and theme. Every published article is served through an authenticated, tenant-isolated Headless Content Delivery API, an authenticated RSS 2.0 feed, signed webhooks, and zero-dependency SDKs across every major web language.

In fact, the `/notes/` section you are reading right now is wired up with this exact pattern.

## 1. Two-Key Security Model & Publication Isolation

When multiple teams and individual creators publish both personal and corporate blogs on the same platform, there is zero room for cross-tenant leakage, accidentally publishing a personal draft to a company blog, or a website pulling the wrong feed.

Bylined separates **read-only content delivery** from **publishing and studio writes** using two distinct credential classes:

| Credential Prefix | Purpose | Minimum Role to Mint | Scope |
|---|---|---|---|
| `bnl_pub_...` | Read-only Headless Content Delivery (`/api/content/posts`, `[slug]`, `feed.xml`) | `admin` or `owner` | Cryptographically bound in D1 (SHA-256 hash only) to **one `(org_id, publication_id)`** channel and optional `allowedOrigins` |
| `bnl_live_...` | Studio writes, publishing (`/api/publish/dispatch`), and key management (`/api/content/keys`) | Org member (`editor`+ to publish, `admin`+ to mint keys) | Bound to the user's verified `org_id` and `org_memberships` role |

Core security invariants enforced on the server:

- **Zero Trust in Client Parameters**: Client-supplied `?org=` or `?publication=` query parameters are ignored on `/api/content/*`. The server derives `(org_id, publication_id)` exclusively from the SHA-256 hash of the verified `bnl_pub_...` token. Unauthenticated requests return `401`.
- **Private Cache Isolation**: Content Delivery responses return `Cache-Control: private, max-age=60` so shared edge caches never bleed one publication's payload into another tenant's response.
- **Origin Locking for Browser Embeds**: Content Delivery Keys accept an `allowedOrigins` allowlist. If a browser sends an `Origin` header outside that list, Bylined rejects the request with `403`.
- **RBAC-Enforced Publishing**: Every call to `POST /api/publish/dispatch` -- whether from a browser session or a programmatic `bnl_live_...` key -- is verified against `org_memberships` (`editor`, `admin`, or `owner` required) and targets an explicit `publicationId`.

Every SDK talks to the same authenticated HTTP surface:

- `GET /api/content/posts?tag=<tag>&limit=20&offset=0&format=both` (`Authorization: Bearer bnl_pub_...`) -- lists published articles for the key's bound publication, returning metadata (`id`, `orgId`, `publicationId`, `slug`, `title`, `subtitle`, `authorName`, `tags`, `readingTime`, `publishedAt`, `url`) plus sanitized `html` and raw `markdown`.
- `GET /api/content/posts/<slug>?format=both` (`Authorization: Bearer bnl_pub_...`) -- fetches a single published article by slug from that exact publication (returning `404` if missing, draft, or in another publication).
- `GET /api/content/feed.xml?token=bnl_pub_...` -- authenticated RSS 2.0 feed scoped strictly to the key's bound publication.
- `POST <your-webhook-url>` -- optional real-time push notification signed with `x-bylined-signature: sha256=<hex>` using HMAC-SHA256 whenever a post is published or updated.

## 2. Provisioning & Rotating Publication Keys

Before your website can read live posts, an `admin` or `owner` in your Bylined organization mints a dedicated `bnl_pub_...` key for that specific site and publication channel.

### Mint a Publication-Scoped Key

```bash
curl -X POST "$BYLINED_API_URL/api/content/keys" \
  -H "Authorization: Bearer bnl_live_YOUR_ADMIN_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "label": "Engineering Notes",
    "publicationId": "secnix-notes",
    "allowedOrigins": ["https://your-site.example"]
  }'
```

The raw `bnl_pub_...` token is returned **once** on creation. Bylined stores only its SHA-256 digest and prefix (`key_prefix`) in D1.

### List or Revoke Keys

```bash
# List active and revoked keys for your organization (never returns raw tokens)
curl "$BYLINED_API_URL/api/content/keys" \
  -H "Authorization: Bearer bnl_live_YOUR_ADMIN_KEY"

# Immediately revoke a compromised or retired key
curl -X DELETE "$BYLINED_API_URL/api/content/keys?id=<key_id>" \
  -H "Authorization: Bearer bnl_live_YOUR_ADMIN_KEY"
```

### Bind Secrets to Your Site Runtime

Never commit `bnl_pub_...` or webhook signing secrets to Git. On Cloudflare Workers, store them as encrypted Worker secrets:

```bash
npx wrangler secret put BYLINED_CONTENT_KEY
npx wrangler secret put BYLINED_WEBHOOK_SECRET
```

## 3. Multi-Blog Isolation & Role-Based Publishing

A single creator or engineering team can run completely isolated publications -- for instance, `secnix-notes` for corporate engineering deep dives and `personal` for personal essays -- without any risk of cross-publishing:

1. **Separate Publication Channels**: Each publication has its own `publicationId` and its own `bnl_pub_...` delivery key. A site configured with the `secnix-notes` key can never see articles published to `personal`, even if both live in the same organization.
2. **Explicit Target on Publish**: When publishing via `POST /api/publish/dispatch` (or the Studio publish panel), specify `publicationId`:

```bash
curl -X POST "$BYLINED_API_URL/api/publish/dispatch" \
  -H "Authorization: Bearer bnl_live_YOUR_EDITOR_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "provider": "bylined_blog",
    "publicationId": "secnix-notes",
    "title": "Zero-Trust Headless Publishing",
    "slug": "zero-trust-headless-publishing",
    "subtitle": "How publication-scoped keys isolate multi-tenant feeds.",
    "tags": ["Web & Edge", "Security"],
    "markdown": "# Zero-Trust Headless Publishing\n\n...",
    "publishStatus": "published"
  }'
```

3. **Organization RBAC**: Only users with `editor`, `admin`, or `owner` membership in the target organization can publish. Users with `viewer` access receive `403`, and callers outside the organization cannot publish to or mint keys for it.

## 4. Multi-Language Zero-Dependency SDKs

Each official Bylined SDK (`secnix/bylined-sdk`) uses only the language's standard library or native Web APIs (`fetch`, Web Crypto, `urllib`, `net/http`, `file_get_contents`, `Net::HTTP`). Zero transitive dependency trees, zero build friction.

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

## 5. How Our `/notes/` Route Runs Fail-Closed Hybrid Live + Archive

Many engineering sites already have years of Markdown or static posts committed in Git. You do not need to migrate your entire archive on day one to adopt Bylined.

On `/notes/`, we run a fail-closed hybrid pattern:

1. **Local Archive**: Historical 2018--2019 Engineering Titbits and core reference essays live as Markdown files in the site's Astro Content Collection.
2. **Authenticated Live Feed**: When the Cloudflare Worker secret `BYLINED_CONTENT_KEY` (`bnl_pub_...`) is configured, `/notes/` calls `bylined.listPosts()` (with a strict 2.5-second `AbortController` timeout) and merges newly published posts from the bound `secnix-notes` publication into the grid, deduplicating by slug and sorting newest-first. If the key is unset, no upstream call is attempted.
3. **Dynamic Slug Resolution**: `/notes/[slug]/` checks the local collection first and falls back to `bylined.getPost(slug, { format: 'html' })`, rendering live Bylined posts inside the exact same editorial layout with zero rebuild or redeploy required.
4. **Resilience by Default**: If the upstream request ever times out, the page still renders the full local archive cleanly with zero 5xx errors.

## 6. Fail-Closed Webhook Verification (HMAC-SHA256)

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

## 7. Choosing Between Push and Pull

Bylined supports both integration models so you can match your existing infrastructure:

| Model | Best For | How It Works |
|---|---|---|
| **Headless Pull (Authenticated SDK)** | Dynamic sites, Cloudflare Workers, Next.js, Django, Rails | Fetch via `BylinedClient({ contentKey })` scoped to one `(org_id, publication_id)`; zero rebuilds when publishing. |
| **GitHub Repo Push** | Strictly static sites (Astro static, Hugo, Jekyll, Eleventy) | Bylined commits Markdown with frontmatter straight to your repo and triggers CI. |
| **Signed Webhook + Cache Purge** | High-traffic edge sites needing instant invalidation | Combine Headless Pull with `/api/bylined/webhook` to purge cached routes the second an article goes live. |

Your website stays yours -- fast, portable, and cryptographically isolated -- while Bylined handles the voice-to-editorial workflow behind the scenes.
