'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '../db';
import { applications, auditLogs, notifications, students, users } from '../db/schema';
import { getCurrentUser } from '../auth/session';
import { sendEmail } from '../email/resend';
import { generateStructuredJson } from '../ai/gemini';
import { DEMO_READ_ONLY_ERROR, isDemoEmail } from '@/lib/demo-guard';

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

const statusSchema = z.object({
  applicationId: z.string().uuid(),
  status: z.enum([
    'APPLIED',
    'SHORTLISTED',
    'IN_PROGRESS',
    'REJECTED',
    'OFFERED',
  ]),
});

export async function updateCandidateStatusAction(input: {
  applicationId: string;
  status: 'APPLIED' | 'SHORTLISTED' | 'IN_PROGRESS' | 'REJECTED' | 'OFFERED';
}) {
  const actor = await getCurrentUser();
  if (!actor || (actor.role !== 'RECRUITER' && actor.role !== 'ADMIN')) {
    return {
      success: false as const,
      error: 'Only Recruiters or Admins can update candidate statuses.',
    };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  const parsed = statusSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: 'Invalid status update.' };
  }

  const { applicationId, status } = parsed.data;

  const app = await db.query.applications.findFirst({
    where: eq(applications.id, applicationId),
    with: {
      drive: { with: { company: true } },
      student: { with: { user: true } },
    },
  });

  if (!app || app.drive.collegeId !== actor.collegeId) {
    return { success: false as const, error: 'Application not found.' };
  }

  if (
    actor.role === 'RECRUITER' &&
    actor.companyId &&
    app.drive.companyId !== actor.companyId
  ) {
    return {
      success: false as const,
      error: 'You are not authorized to manage another company’s drive.',
    };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(applications)
      .set({ status })
      .where(eq(applications.id, applicationId));

    if (status === 'OFFERED') {
      await tx
        .update(students)
        .set({
          placementStatus: 'PLACED',
          placedTier: app.drive.tier,
        })
        .where(eq(students.userId, app.studentId));
    }

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'application',
      entityId: applicationId,
      action: 'RECRUITER_STATUS_UPDATE',
      diff: { before: app.status, after: status },
    });

    if (status === 'SHORTLISTED' || status === 'OFFERED' || status === 'REJECTED') {
      const titleMap = {
        SHORTLISTED: `Shortlisted — ${app.drive.company.name}`,
        OFFERED: `Offer Extended — ${app.drive.company.name}`,
        REJECTED: `Application Update — ${app.drive.company.name}`,
      };
      const messageMap = {
        SHORTLISTED: `You have been shortlisted for ${app.drive.title} at ${app.drive.company.name}. Watch for interview schedule updates.`,
        OFFERED: `Congratulations! ${app.drive.company.name} has extended you a placement offer for ${app.drive.title} (${app.drive.tier}).`,
        REJECTED: `Thank you for applying to ${app.drive.title} at ${app.drive.company.name}. Your application was not moved forward.`,
      };

      await tx
        .insert(notifications)
        .values({
          userId: app.studentId,
          type: 'STATUS_UPDATE',
          refId: `${applicationId}:${status}`,
          payload: {
            driveId: app.driveId,
            companyName: app.drive.company.name,
            driveTitle: app.drive.title,
            senderName: actor.name,
            senderEmail: actor.email,
            title: titleMap[status],
            message: messageMap[status],
          },
        })
        .onConflictDoNothing();
    }
  });

  if (status === 'OFFERED') {
    await sendEmail({
      to: app.student.user.email,
      subject: `Offer Extended: ${app.drive.company.name} — ${app.drive.title}`,
      html: `<p>Congratulations ${escapeHtml(app.student.user.name)}!</p><p>You have received a placement offer for <strong>${escapeHtml(app.drive.title)}</strong> at <strong>${escapeHtml(app.drive.company.name)}</strong> (${escapeHtml(app.drive.tier)}).</p>`,
    });
  }

  revalidatePath('/recruiter/dashboard');
  revalidatePath('/recruiter/applicants');
  revalidatePath('/recruiter/shortlisted');
  revalidatePath('/student/applications');
  revalidatePath('/student/dashboard');
  return { success: true as const };
}


const candidateBriefSchema = z.object({
  fitVerdict: z.enum(['STRONG_FIT', 'MODERATE_FIT', 'WEAK_FIT']),
  summaryBullets: z.array(z.string().min(2)),
  tailoredQuestions: z.array(z.object({
    topic: z.string(),
    question: z.string()
  })).min(3)
})

export async function generateCandidateBriefAction(input: {
  studentUserId: string,
  driveTitle: string
}) {
  const actor = await getCurrentUser()
  if (!actor || (actor.role !== 'ADMIN' && actor.role !== 'RECRUITER')) {
    return {
      success: false as const,
      error: "Unauthorized"
    }
  }

  const user = await db.query.users.findFirst({
    where: and(
      eq(users.id, input.studentUserId),
      eq(users.collegeId, actor.collegeId)
    ),
    with: {
      student: {
        with: {
          resumes: {
            orderBy: (r, { desc: dFn }) => [dFn(r.version)],
            limit: 1,
          },
        },
      },
    },
  })

  if (!user || !user.student) {
    return { success: false as const, error: 'Candidate not found.' };
  }

  const latestResume = user.student.resumes[0];

  const prompt = `You are assisting a technical recruiter interviewing a campus candidate for "${input.driveTitle}".
Verified Academic Profile: Branch=${user.student.branch}, CGPA=${user.student.cgpa}, Active Backlogs=${user.student.activeBacklogs}.
Review the attached resume (if present) and return ONLY valid JSON:
- "fitVerdict": "STRONG_FIT" | "MODERATE_FIT" | "LOW_FIT"
- "summaryBullets": 3 concise recruiter bullets highlighting projects, skills, and any risks
- "tailoredQuestions": 5 objects { "topic": string, "question": string } referencing specific projects or skills from their resume`;

  return generateStructuredJson({
    userId: actor.id,
    prompt,
    schema: candidateBriefSchema,
    pdfUrl: latestResume?.fileKey,
    cacheKey: `ai:brief:${user.id}:${latestResume?.id ?? 'noresume'}:${input.driveTitle}`,
    cacheTtlSeconds: 3600,
  });
}