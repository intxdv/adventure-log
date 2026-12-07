interface Env {
  RESEND_API_KEY?: string;
  MEMO_NOTIFY_TO_EMAIL?: string;
  MEMO_NOTIFY_FROM_EMAIL?: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

interface MemoNotifyPayload {
  name?: unknown;
  handle?: unknown;
  message?: unknown;
  created_at?: unknown;
}

const DEFAULT_TO_EMAIL = 'selvagant@gmail.com';
const DEFAULT_FROM_EMAIL = 'Adventure Log <onboarding@resend.dev>';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  const apiKey = env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return jsonResponse({ ok: false, error: 'Email service is not configured.' }, 503);
  }

  let payload: MemoNotifyPayload;
  try {
    payload = (await request.json()) as MemoNotifyPayload;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON payload.' }, 400);
  }

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const message = typeof payload.message === 'string' ? payload.message.trim() : '';
  const handle = typeof payload.handle === 'string' ? payload.handle.trim() : '';
  const createdAt =
    typeof payload.created_at === 'string' && payload.created_at.trim()
      ? payload.created_at.trim()
      : new Date().toISOString();

  if (!name || name.length > 60 || !message || message.length > 500 || handle.length > 60) {
    return jsonResponse({ ok: false, error: 'Invalid memo fields.' }, 400);
  }

  const safeName = escapeHtml(name);
  const safeHandle = handle ? escapeHtml(handle) : '';
  const safeMessage = escapeHtml(message).replaceAll('\n', '<br />');
  const safeTimestamp = escapeHtml(createdAt);

  const toEmail = env.MEMO_NOTIFY_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL;
  const fromEmail = env.MEMO_NOTIFY_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL;

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; color: #171717; line-height: 1.6;">
      <p style="font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: #666666; margin-bottom: 16px;">
        Adventure Log &middot; New Memo Pending Review
      </p>
      <div style="border: 1px solid #e5e5e5; border-radius: 8px; padding: 20px; background: #fafafa;">
        <p style="margin: 0 0 8px;"><strong>From:</strong> ${safeName}${safeHandle ? ` (${safeHandle})` : ''}</p>
        <p style="margin: 0 0 16px; font-size: 13px; color: #666666;"><strong>Sent at:</strong> ${safeTimestamp}</p>
        <p style="margin: 0; white-space: pre-wrap;">${safeMessage}</p>
      </div>
      <p style="font-size: 12px; color: #666666; margin-top: 16px;">
        Approve or curate this dispatch in your Wanderer admin console.
      </p>
    </div>
  `.trim();

  const text = [
    'Adventure Log - New Memo Pending Review',
    `From: ${name}${handle ? ` (${handle})` : ''}`,
    `Sent at: ${createdAt}`,
    '',
    message,
  ].join('\n');

  try {
    const resendRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject: `New Adventure Log Memo from ${name}`,
        html,
        text,
      }),
    });

    if (!resendRes.ok) {
      return jsonResponse({ ok: false, error: 'Email provider rejected request.' }, 502);
    }

    return jsonResponse({ ok: true }, 200);
  } catch {
    return jsonResponse({ ok: false, error: 'Failed to reach email provider.' }, 502);
  }
}
