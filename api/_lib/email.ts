// Server-side transactional email helper powered by Resend (OTP, Password Reset, Email Verification).
import { Resend } from 'resend';
import { AppError } from './errors';
import { getServerEnv } from './env';

let resendClient: Resend | null = null;

function getResendClient(): Resend {
  const env = getServerEnv();
  if (!env.RESEND_API_KEY) {
    throw new AppError(
      'Email service is not configured (missing RESEND_API_KEY)',
      503,
      'EMAIL_NOT_CONFIGURED'
    );
  }
  if (!resendClient) {
    resendClient = new Resend(env.RESEND_API_KEY);
  }
  return resendClient;
}

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendTransactionalEmail(options: SendEmailOptions): Promise<{ id: string }> {
  const env = getServerEnv();
  const client = getResendClient();

  const { data, error } = await client.emails.send({
    from: env.EMAIL_FROM,
    to: options.to,
    subject: options.subject,
    html: options.html,
    text: options.text,
  });

  if (error || !data?.id) {
    throw new AppError(
      error?.message || 'Failed to send email',
      502,
      'EMAIL_DELIVERY_FAILED'
    );
  }

  return { id: data.id };
}
