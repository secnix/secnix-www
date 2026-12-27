import type { APIRoute } from 'astro';

export const prerender = false;

interface ContactPayload {
  name?: string;
  email?: string;
  topic?: string;
  message?: string;
}

export const POST: APIRoute = async ({ request, locals }) => {
  try {
    const body = (await request.json()) as ContactPayload;
    const name = (body.name || '').trim();
    const email = (body.email || '').trim();
    const topic = (body.topic || 'advisory').trim();
    const message = (body.message || '').trim();

    if (!name || !email || !email.includes('@') || !message) {
      return new Response(
        JSON.stringify({ ok: false, error: 'Name, valid email, and message are required.' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const runtimeEnv = (locals as { runtime?: { env?: Record<string, string | undefined> } }).runtime?.env;

    if (runtimeEnv?.RESEND_API_KEY && runtimeEnv?.CONTACT_TO_EMAIL) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${runtimeEnv.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: 'Secnix Systems <noreply@secnix.com>',
          to: [runtimeEnv.CONTACT_TO_EMAIL],
          reply_to: email,
          subject: `[Secnix Inquiry: ${topic}] ${name}`,
          text: `From: ${name} <${email}>\nTopic: ${topic}\n\n${message}`,
        }),
      });

      if (!resendRes.ok) {
        return new Response(
          JSON.stringify({ ok: false, error: 'Failed to dispatch email notification.' }),
          { status: 502, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(
      JSON.stringify({ ok: true, receivedAt: new Date().toISOString() }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch {
    return new Response(
      JSON.stringify({ ok: false, error: 'Invalid JSON request body.' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
};
