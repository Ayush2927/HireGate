'use server';

import { createHash, randomBytes } from 'node:crypto';
import { and, eq, gt, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '../db';
import { users } from '../db/schema';
import { hashPassword } from '../auth/password';
import { checkAuthRateLimit } from '../redis';
import { sendEmail } from '../email/resend';

function sha256(value: string): string {
  return createHash('sha256').update(value).digest('hex');
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

import { DEMO_READ_ONLY_ERROR, isDemoEmail } from '@/lib/demo-guard';

export async function requestPasswordResetAction(emailInput: string) {
  const email = emailInput.toLowerCase().trim();
  if (isDemoEmail(email)) {
    return {
      success: false,
      error: DEMO_READ_ONLY_ERROR,
    };
  }
  const rate = await checkAuthRateLimit(`reset:${email}`);
  if (!rate.allowed) {
    return {
      success: false,
      error: 'Too many reset attempts. Try again in a minute.',
    };
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, email),
  });

  if (!user) {
    return { success: true };
  }

  const rawToken = randomBytes(32).toString('hex');
  const tokenHash = sha256(rawToken);
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await db
    .update(users)
    .set({ resetTokenHash: tokenHash, resetTokenExpiresAt: expiresAt })
    .where(eq(users.id, user.id));

  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  const resetLink = `${baseUrl}/forgot-password?token=${rawToken}`;

  await sendEmail({
    to: user.email,
    subject: 'Reset your HireGate password',
    html: `<p>Hi ${escapeHtml(user.name)},</p><p>Click below to reset your password (expires in 15 minutes):</p><p><a href="${resetLink}">${escapeHtml(resetLink)}</a></p>`,
  });

  return { success: true };
}

const resetSchema = z.object({
  token: z.string().min(10),
  newPassword: z.string().min(6, 'Password must be at least 6 characters.'),
});

export async function resetPasswordAction(input: {
  token: string;
  newPassword: string;
}) {
  const parsed = resetSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? 'Invalid input.',
    };
  }

  const tokenHash = sha256(parsed.data.token);

  const user = await db.query.users.findFirst({
    where: and(
      eq(users.resetTokenHash, tokenHash),
      gt(users.resetTokenExpiresAt, new Date())
    ),
  });

  if (!user) {
    return { success: false, error: 'Reset link is invalid or has expired.' };
  }

  await db
    .update(users)
    .set({
      passwordHash: hashPassword(parsed.data.newPassword),
      resetTokenHash: null,
      resetTokenExpiresAt: null,
      tokenVersion: sql`${users.tokenVersion} + 1`,
    })
    .where(eq(users.id, user.id));

  return { success: true };
}

const contactSchema = z.object({
  name: z.string().trim().min(2),
  email: z.string().trim().email(),
  college: z.string().trim().min(2),
  message: z.string().trim().min(5),
});

export async function sendDemoRequestAction(input: {
  name: string;
  email: string;
  college: string;
  message: string;
}) {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: 'Please fill in all fields validly.' };
  }

  const rate = await checkAuthRateLimit(`contact:${parsed.data.email}`);
  if (!rate.allowed) {
    return { success: false, error: 'Too many requests. Please wait a minute.' };
  }

  const adminRecipient = process.env.CONTACT_TO_EMAIL || parsed.data.email;

  return sendEmail({
    to: adminRecipient,
    subject: `HireGate Demo Request — ${parsed.data.college}`,
    html: `<p><strong>Name:</strong> ${escapeHtml(parsed.data.name)}</p><p><strong>Email:</strong> ${escapeHtml(parsed.data.email)}</p><p><strong>College:</strong> ${escapeHtml(parsed.data.college)}</p><p>${escapeHtml(parsed.data.message)}</p>`,
  });
}
