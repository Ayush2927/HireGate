import { Resend } from 'resend';

const apiKey = process.env.RESEND_API_KEY;
const emailFrom =
  process.env.EMAIL_FROM || 'HireGate <onboarding@resend.dev>';

const isConfigured =
  Boolean(apiKey) && !apiKey!.includes('re_123456789');

const resendClient = isConfigured ? new Resend(apiKey!) : null;

export interface SendEmailInput {
  to: string;
  subject: string;
  html: string;
}

/**
 * Sends a transactional email via Resend.
 * Fails gracefully if RESEND_API_KEY is not configured yet (e.g. CI).
 */
export async function sendEmail(input: SendEmailInput): Promise<{
  success: boolean;
  error?: string;
}> {
  if (!resendClient) {
    console.warn(
      '[Resend] RESEND_API_KEY not configured — skipping email to:',
      input.to
    );
    return { success: false, error: 'Email service is not configured.' };
  }

  const { error } = await resendClient.emails.send({
    from: emailFrom,
    to: input.to,
    subject: input.subject,
    html: input.html,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  return { success: true };
}
