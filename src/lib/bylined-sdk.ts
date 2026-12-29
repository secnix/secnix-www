/**
 * Secnix Bylined -- Official Zero-Dependency TypeScript / JavaScript SDK (@secnix/bylined-sdk).
 * Works natively in Node 20+, Cloudflare Workers, Deno, Bun, Astro, Next.js, Remix, and browsers.
 *
 * Security Model:
 * - Content Delivery reads (`listPosts`, `getPost`, `getFeedUrl`) require a publication-scoped
 *   Content Delivery Key (`contentKey: 'bnl_pub_...'`), cryptographically bound to one
 *   `(org_id, publication_id)` on the server.
 * - Publishing & Studio writes (`publishDispatch`, `createContentKey`, etc.) require a Studio
 *   API Key (`apiKey: 'bnl_live_...'`) with org RBAC enforcement.
 */

export interface BylinedClientOptions {
  baseUrl?: string;
  /** Read-only Content Delivery Key (`bnl_pub_...`) scoped to one organization and publication. */
  contentKey?: string;
  /** Programmatic Studio API Key (`bnl_live_...`) for publishing, key management, and AI endpoints. */
  apiKey?: string;
  fetchImpl?: typeof fetch;
}

export interface BylinedApiResponse<T> {
  data: T;
  status: number;
  tokensCharged?: number;
  tokensRemaining?: number;
}

export interface BylinedPost {
  id: string;
  orgId: string;
  publicationId: string;
  slug: string;
  title: string;
  subtitle: string;
  authorName: string;
  tags: string[];
  readingTime: string;
  status: 'draft' | 'published';
  publishedAt: string;
  updatedAt: string;
  url: string;
  markdown?: string;
  html?: string;
}

export interface ListPostsOptions {
  tag?: string;
  limit?: number;
  offset?: number;
  format?: 'html' | 'markdown' | 'both';
}

export interface ListPostsResponse {
  orgId: string;
  publicationId: string;
  count: number;
  limit: number;
  offset: number;
  posts: BylinedPost[];
}

export class BylinedApiError extends Error {
  status: number;
  code?: string;
  body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = 'BylinedApiError';
    this.status = status;
    this.code =
      typeof body === 'object' && body !== null && 'code' in body
        ? String((body as { code?: unknown }).code)
        : undefined;
    this.body = body;
  }
}

const DEFAULT_HOST = ['bylined', 'secnix', 'com'].join('.');

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

/**
 * Verifies an HMAC-SHA256 `x-bylined-signature: sha256=<hex>` webhook header using Web Crypto.
 * Works identically in Cloudflare Workers, Node 20+, Deno, and Bun.
 */
export async function verifyBylinedWebhookSignature(opts: {
  rawBody: string;
  signatureHeader: string | null | undefined;
  signingSecret: string;
}): Promise<boolean> {
  if (!opts.signatureHeader || !opts.signingSecret) return false;
  const provided = opts.signatureHeader.trim().replace(/^sha256=/i, '').toLowerCase();
  if (!/^[0-9a-f]{64}$/.test(provided)) return false;

  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(opts.signingSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuf = await crypto.subtle.sign('HMAC', key, enc.encode(opts.rawBody));
  const expected = Array.from(new Uint8Array(sigBuf))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  return timingSafeEqualHex(provided, expected);
}

export class BylinedClient {
  private readonly contentKey?: string;
  private readonly apiKey?: string;
  private readonly baseUrl: string;
  private readonly fetchImpl: typeof fetch;

  constructor(opts: BylinedClientOptions = {}) {
    this.contentKey = opts.contentKey?.trim() || undefined;
    this.apiKey = opts.apiKey?.trim() || undefined;
    this.baseUrl = (opts.baseUrl || `https://${DEFAULT_HOST}`).replace(/\/+$/, '');
    this.fetchImpl = opts.fetchImpl ?? fetch;
  }

  private async request<T>(
    method: 'GET' | 'POST' | 'DELETE',
    path: string,
    opts: { body?: unknown; authMode?: 'none' | 'content' | 'api' } = {}
  ): Promise<BylinedApiResponse<T>> {
    const authMode = opts.authMode ?? 'none';
    const headers: Record<string, string> = {};

    if (authMode === 'content') {
      if (!this.contentKey) {
        throw new Error(
          'This Bylined content read requires a publication-scoped contentKey (bnl_pub_...).'
        );
      }
      headers.Authorization = `Bearer ${this.contentKey}`;
    } else if (authMode === 'api') {
      if (!this.apiKey) {
        throw new Error('This Bylined API operation requires an apiKey (bnl_live_...).');
      }
      headers.Authorization = `Bearer ${this.apiKey}`;
    }

    if (opts.body !== undefined) {
      headers['content-type'] = 'application/json';
    }

    const res = await this.fetchImpl(`${this.baseUrl}${path}`, {
      method,
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });

    const parsed = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) {
      throw new BylinedApiError(
        parsed?.error || `Bylined API request failed (${res.status})`,
        res.status,
        parsed
      );
    }

    const charged = res.headers.get('x-bylined-tokens-charged');
    const remaining = res.headers.get('x-bylined-tokens-remaining');

    return {
      data: parsed,
      status: res.status,
      tokensCharged: charged ? Number(charged) : undefined,
      tokensRemaining: remaining ? Number(remaining) : undefined,
    };
  }

  /** Lists published articles strictly for the publication bound to `contentKey`. */
  async listPosts(opts: ListPostsOptions = {}): Promise<ListPostsResponse> {
    const params = new URLSearchParams();
    if (opts.tag) params.set('tag', opts.tag);
    if (opts.limit !== undefined) params.set('limit', String(opts.limit));
    if (opts.offset !== undefined) params.set('offset', String(opts.offset));
    if (opts.format) params.set('format', opts.format);

    const qs = params.toString() ? `?${params.toString()}` : '';
    const res = await this.request<ListPostsResponse>('GET', `/api/content/posts${qs}`, {
      authMode: 'content',
    });
    return res.data;
  }

  /** Fetches a single published article by slug from the publication bound to `contentKey`. Returns null on 404. */
  async getPost(
    slug: string,
    opts: { format?: 'html' | 'markdown' | 'both' } = {}
  ): Promise<BylinedPost | null> {
    const params = new URLSearchParams();
    if (opts.format) params.set('format', opts.format);

    const qs = params.toString() ? `?${params.toString()}` : '';
    try {
      const res = await this.request<{ post: BylinedPost }>(
        'GET',
        `/api/content/posts/${encodeURIComponent(slug)}${qs}`,
        { authMode: 'content' }
      );
      return res.data.post ?? null;
    } catch (err) {
      if (err instanceof BylinedApiError && err.status === 404) {
        return null;
      }
      throw err;
    }
  }

  /** Returns the authenticated RSS 2.0 feed URL for the publication bound to `contentKey`. */
  getFeedUrl(opts: { title?: string; link?: string } = {}): string {
    if (!this.contentKey) {
      throw new Error('getFeedUrl() requires a publication-scoped contentKey (bnl_pub_...).');
    }
    const params = new URLSearchParams({ token: this.contentKey });
    if (opts.title) params.set('title', opts.title);
    if (opts.link) params.set('link', opts.link);
    return `${this.baseUrl}/api/content/feed.xml?${params.toString()}`;
  }

  health() {
    return this.request<{ status: string; product: string }>('GET', '/api/health');
  }

  getTokenBalance(currency?: string) {
    const qs = currency ? `?currency=${encodeURIComponent(currency)}` : '';
    return this.request<Record<string, unknown>>('GET', `/api/tokens/balance${qs}`, {
      authMode: 'api',
    });
  }

  listContentKeys() {
    return this.request<Record<string, unknown>>('GET', '/api/content/keys', { authMode: 'api' });
  }

  createContentKey(input: {
    label: string;
    publicationId: string;
    allowedOrigins?: string[];
  }) {
    return this.request<Record<string, unknown>>('POST', '/api/content/keys', {
      body: input,
      authMode: 'api',
    });
  }

  revokeContentKey(id: string) {
    return this.request<Record<string, unknown>>(
      'DELETE',
      `/api/content/keys?id=${encodeURIComponent(id)}`,
      { authMode: 'api' }
    );
  }

  publishDispatch(input: {
    provider?: 'bylined_blog' | 'github_repo' | 'ghost' | 'wordpress' | 'hashnode' | 'devto' | 'medium' | 'webhook';
    publicationId?: string;
    connectionId?: string;
    title: string;
    slug?: string;
    subtitle?: string;
    tags?: string[];
    markdown: string;
    publishStatus?: 'draft' | 'published';
  }) {
    return this.request<Record<string, unknown>>('POST', '/api/publish/dispatch', {
      body: input,
      authMode: 'api',
    });
  }

  captureSpokenDraft(input: {
    transcriptText: string;
    titleHint?: string;
    format?: 'article' | 'social_thread' | 'podcast_short';
    llmProvider?: string;
  }) {
    return this.request<Record<string, unknown>>('POST', '/api/spokendraft/capture', {
      body: input,
      authMode: 'api',
    });
  }

  produceRoundtable(input: {
    topic: string;
    engagementId?: string;
    panelistCount?: number;
    targetMinutes?: number;
  }) {
    return this.request<Record<string, unknown>>('POST', '/api/roundtable/produce', {
      body: input,
      authMode: 'api',
    });
  }

  listWebhooks() {
    return this.request<Record<string, unknown>>('GET', '/api/webhooks', { authMode: 'api' });
  }

  registerWebhook(input: { url: string; events?: string[]; description?: string }) {
    return this.request<Record<string, unknown>>('POST', '/api/webhooks', {
      body: input,
      authMode: 'api',
    });
  }
}
