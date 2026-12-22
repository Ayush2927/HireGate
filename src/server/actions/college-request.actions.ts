'use server';

import { createHash, randomBytes } from 'crypto';
import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '../db';
import { collegeRequests, colleges, users } from '../db/schema';
import { getCurrentUser } from '../auth/session';
import { hashPassword } from '../auth/password';
import { sendEmail } from '../email/resend';
import { checkAuthRateLimit } from '../redis';
import { generateJoinCode } from '@/lib/join-code';

function sha256(value: string) {
  return createHash('sha256').update(value).digest('hex');
}

const requestSchema = z.object({
  collegeName: z.string().trim().min(3, 'Enter your full college name.'),
  applicantName: z.string().trim().min(2, 'Enter your full name.'),
  applicantEmail: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  proofUrl: z
    .string()
    .trim()
    .optional()
    .refine(
      (v) => !v || /^https?:\/\/.+/i.test(v),
      'Proof link must start with http:// or https://'
    ),
  notes: z.string().trim().max(500).optional(),
});

export async function submitCollegeRequestAction(input: {
  collegeName: string;
  applicantName: string;
  applicantEmail: string;
  proofUrl?: string;
  notes?: string;
}) {
  const parsed = requestSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? 'Invalid request details.',
    };
  }

  const rate = await checkAuthRateLimit(`college-req:${parsed.data.applicantEmail}`);
  if (!rate.allowed) {
    return {
      success: false as const,
      error: 'Too many requests. Please try again in a minute.',
    };
  }

  const [created] = await db
    .insert(collegeRequests)
    .values({
      collegeName: parsed.data.collegeName,
      applicantName: parsed.data.applicantName,
      applicantEmail: parsed.data.applicantEmail,
      proofUrl: parsed.data.proofUrl || null,
      notes: parsed.data.notes || null,
      status: 'PENDING',
    })
    .returning();

  return { success: true as const, requestId: created.id };
}

export async function approveCollegeRequestAction(requestId: string) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'SUPER_ADMIN') {
    return {
      success: false as const,
      error: 'Only the platform Super Admin can approve college requests.',
    };
  }

  const reqRow = await db.query.collegeRequests.findFirst({
    where: eq(collegeRequests.id, requestId),
  });
  if (!reqRow) {
    return { success: false as const, error: 'Request not found.' };
  }
  if (reqRow.status !== 'PENDING') {
    return { success: false as const, error: 'This request has already been reviewed.' };
  }

  const existingUser = await db.query.users.findFirst({
    where: eq(users.email, reqRow.applicantEmail),
  });
  if (existingUser) {
    return {
      success: false as const,
      error: `An account with ${reqRow.applicantEmail} already exists.`,
    };
  }

  let joinCode = generateJoinCode(reqRow.collegeName);
  for (let i = 0; i < 5; i++) {
    const taken = await db.query.colleges.findFirst({
      where: eq(colleges.joinCode, joinCode),
      columns: { id: true },
    });
    if (!taken) break;
    joinCode = generateJoinCode(reqRow.collegeName);
  }

  const rawResetToken = randomBytes(32).toString('hex');
  const resetTokenHash = sha256(rawResetToken);
  const resetTokenExpiresAt = new Date(Date.now() + 48 * 60 * 60 * 1000);
  const randomTempPassword = randomBytes(16).toString('hex');

  await db.transaction(async (tx) => {
    const [college] = await tx
      .insert(colleges)
      .values({
        name: reqRow.collegeName,
        emailDomain: null,
        joinCode,
        joinEnabled: true,
      })
      .returning();

    await tx.insert(users).values({
      collegeId: college.id,
      name: reqRow.applicantName,
      email: reqRow.applicantEmail,
      passwordHash: hashPassword(randomTempPassword),
      role: 'ADMIN',
      tokenVersion: 0,
      resetTokenHash,
      resetTokenExpiresAt,
    });

    await tx
      .update(collegeRequests)
      .set({
        status: 'APPROVED',
        reviewedById: actor.id,
        reviewedAt: new Date(),
      })
      .where(eq(collegeRequests.id, requestId));
  });

  const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
  const setupLink = `${baseUrl}/forgot-password?token=${rawResetToken}`;

  await sendEmail({
    to: reqRow.applicantEmail,
    subject: `Your HireGate Workspace for ${reqRow.collegeName} is Ready`,
    html: `
      <div style="font-family:system-ui,sans-serif;max-width:520px;margin:auto;">
        <h2>Welcome to HireGate, ${reqRow.applicantName}</h2>
        <p>Your placement workspace for <strong>${reqRow.collegeName}</strong> has been approved.</p>
        <p><strong>Student Join Code:</strong> <code style="background:#f1f5f9;padding:4px 8px;border-radius:6px;">${joinCode}</code></p>
        <p>Click the button below to set your Admin password (valid for 48 hours):</p>
        <p style="margin:24px 0;">
          <a href="${setupLink}" style="background:#2563EB;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:600;">
            Set Admin Password
          </a>
        </p>
        <p style="color:#64748b;font-size:12px;">Or copy this link: ${setupLink}</p>
      </div>
    `,
  });

  revalidatePath('/super-admin');
  return { success: true as const, joinCode };
}

export async function rejectCollegeRequestAction(requestId: string) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'SUPER_ADMIN') {
    return {
      success: false as const,
      error: 'Only the platform Super Admin can reject college requests.',
    };
  }

  await db
    .update(collegeRequests)
    .set({
      status: 'REJECTED',
      reviewedById: actor.id,
      reviewedAt: new Date(),
    })
    .where(eq(collegeRequests.id, requestId));

  revalidatePath('/super-admin');
  return { success: true as const };
}
