import type { APIRoute } from 'astro';
import { verifyBylinedWebhookSignature } from '../../../lib/bylined-sdk';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const runtimeEnv = (locals as { runtime?: { env?: Record<string, string | undefined> } }).runtime?.env;
  const signingSecret = (runtimeEnv?.BYLINED_WEBHOOK_SECRET || '').trim();
  const rawBody = await request.text();

  if (signingSecret) {
    const valid = await verifyBylinedWebhookSignature({
      rawBody,
      signatureHeader: request.headers.get('x-bylined-signature'),
      signingSecret,
    });
    if (!valid) {
      return new Response(JSON.stringify({ ok: false, error: 'Invalid webhook signature.' }), {
        status: 401,
        headers: { 'content-type': 'application/json' },
      });
    }
  }

  let payload: { event?: string; slug?: string; title?: string; status?: string } = {};
  try {
    payload = JSON.parse(rawBody) as typeof payload;
  } catch {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid JSON payload.' }), {
      status: 400,
      headers: { 'content-type': 'application/json' },
    });
  }

  return new Response(
    JSON.stringify({
      ok: true,
      received: true,
      event: payload.event || 'article.published',
      slug: payload.slug || null,
      receivedAt: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }
  );
};
