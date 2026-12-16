// Server-side WhatsApp Cloud API (Meta Graph API) helper using native fetch.
import { AppError } from './errors';
import { getServerEnv } from './env';

export interface SendWhatsAppTextInput {
  toPhone: string;
  body: string;
}

export function normalizeWhatsAppPhone(raw: string): string {
  return raw.replace(/[^\d]/g, '');
}

export async function sendWhatsAppTextMessage(
  input: SendWhatsAppTextInput
): Promise<{ messageId: string }> {
  const env = getServerEnv();
  if (!env.WHATSAPP_API_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    throw new AppError(
      'WhatsApp Cloud API is not configured (missing WHATSAPP_API_TOKEN or WHATSAPP_PHONE_NUMBER_ID)',
      503,
      'WHATSAPP_NOT_CONFIGURED'
    );
  }

  const normalizedPhone = normalizeWhatsAppPhone(input.toPhone);
  const endpoint = `https://graph.facebook.com/${env.WHATSAPP_API_VERSION}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_API_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: normalizedPhone,
      type: 'text',
      text: {
        preview_url: false,
        body: input.body,
      },
    }),
  });

  const payload = (await response.json().catch(() => null)) as {
    messages?: Array<{ id: string }>;
    error?: { message?: string };
  } | null;

  if (!response.ok || !payload?.messages?.[0]?.id) {
    throw new AppError(
      payload?.error?.message || `WhatsApp API failed with status ${response.status}`,
      502,
      'WHATSAPP_DELIVERY_FAILED'
    );
  }

  return { messageId: payload.messages[0].id };
}
