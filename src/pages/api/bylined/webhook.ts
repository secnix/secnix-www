import type { APIRoute } from 'astro';
import { verifyBylinedWebhookSignature } from '../../../lib/bylined-sdk';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const runtimeEnv = (locals as { runtime?: { env?: Record<string, string | undefined> } }).runtime?.env;
  const signingSecret = (runtimeEnv?.BYLINED_WEBHOOK_SECRET || '').trim();

  // Fail closed: never accept webhook deliveries when signing secret is unconfigured.
  if (!signingSecret) {
    return new Response(
      JSON.stringify({ ok: false, error: 'Webhook signing secret is not configured.' }),
      {
        status: 503,
        headers: { 'content-type': 'application/json' },
      }
    );
  }

  const rawBody = await request.text();
  const valid = await verifyBylinedWebhookSignature({
    rawBody,
    signatureHeader: request.headers.get('x-bylined-signature'),
    signingSecret,
  });

  if (!valid) {
    return new Response(JSON.stringify({ ok: false, error: 'Invalid or missing webhook signature.' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    });
  }

  let payload: { event?: string; slug?: string; title?: string; status?: string; publicationId?: string } = {};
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
      publicationId: payload.publicationId || null,
      slug: payload.slug || null,
      receivedAt: new Date().toISOString(),
    }),
    {
      status: 200,
      headers: { 'content-type': 'application/json' },
    }
  );
};
