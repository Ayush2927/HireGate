'use server';

import { and, eq, desc } from 'drizzle-orm';
import { db } from '../db';
import { applications, resumes } from '../db/schema';
import { getCurrentUser } from '../auth/session';
import {
  getStudentProfile,
  upsertStudentProfile,
  verifyStudentProfile,
  type UpsertStudentProfileInput,
} from '../services/student.service';
import { revalidatePath } from 'next/cache';
import { z } from 'zod'
import { generateStructuredJson } from '../ai/gemini';
import { DEMO_READ_ONLY_ERROR, isDemoEmail } from '@/lib/demo-guard';

/**
 * Server Action: Update or Create Student Profile.
 * Students can edit their marks only while unverified.
 */
export async function updateProfileAction(
  data: UpsertStudentProfileInput,
  targetUserId?: string
) {
  const actor = await getCurrentUser();
  if (!actor) {
    return { success: false, error: 'You must be logged in to update your profile.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false, error: DEMO_READ_ONLY_ERROR };
  }

  const targetId = targetUserId || actor.id;

  const result = await upsertStudentProfile(actor, targetId, data);

  if (result.success) {
    revalidatePath('/profile');
    revalidatePath('/drives');
  }

  return result;
}

/**
 * Server Action: Verify Student Profile (Admin Only).
 * Locks academic marks and creates an audit log entry.
 */
export async function verifyStudentAction(studentUserId: string) {
  const actor = await getCurrentUser();
  if (!actor) {
    return { success: false, error: 'You must be logged in.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false, error: DEMO_READ_ONLY_ERROR };
  }

  try {
    const result = await verifyStudentProfile(actor, studentUserId);

    if (result.success) {
      revalidatePath('/admin/verify');
      revalidatePath('/profile');
    }

    return result;
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to verify student.';
    return {
      success: false,
      error: message,
    };
  }
}

/**
 * Server Action: Save uploaded Cloudinary resume URL to Neon PostgreSQL.
 */
export async function saveResumeAction(fileKey: string) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'STUDENT') {
    return { success: false, error: 'Only students can save resumes.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false, error: DEMO_READ_ONLY_ERROR };
  }

  const cleanedUrl = fileKey.trim();
  if (!cleanedUrl || !cleanedUrl.startsWith('https://res.cloudinary.com/')) {
    return { success: false, error: 'Invalid resume URL.' };
  }

  const profile = await getStudentProfile(actor.id);
  if (!profile) {
    return {
      success: false,
      error: 'Save your Academic Passport before attaching a resume.',
    };
  }

  const existing = await db.query.resumes.findMany({
    where: eq(resumes.studentId, actor.id),
  });

  const [saved] = await db
    .insert(resumes)
    .values({
      studentId: actor.id,
      fileKey: cleanedUrl,
      version: existing.length + 1,
    })
    .returning();

  revalidatePath('/student/profile');
  revalidatePath('/student/dashboard');
  revalidatePath('/student/drives');
  return { success: true, resume: saved };
}

const resumeAnalysisSchema = z.object({
  overallScore: z.number().min(0).max(100),
  summary: z.string(),
  missingSkills: z.array(z.string()),
  strengths: z.array(z.string()),
  improvements: z.array(z.string())

})


export async function analyzeResumeAction(targetRoleJd?: string) {
  const actor = await getCurrentUser()
  if (!actor || actor.role !== 'STUDENT') {
    return {
      success: false as const,
      error: "Only students can analyze resume"
    }
  }

  const latestResume = await db.query.resumes.findFirst({
    where: eq(resumes.studentId, actor.id),
    orderBy: [desc(resumes.version)]
  });

  if (!latestResume) {
    return {
      success: false as const,
      error: "Upload a Resume PDF first"
    }
  }

  const cleanedTarget = targetRoleJd?.trim()
  const targetContext = cleanedTarget
    ? `Target Role / Job Description:\n${cleanedTarget}`
    : 'Target Role: Software Engineer / Full-Stack Developer';

  const prompt = `You are a technical campus placement reviewer. Analyze the attached student resume PDF against the target role. Make sure to be highly accurate.
Return ONLY valid JSON:
- "overallScore": integer 0-100
- "summary": 2-sentence assessment
- "strengths": 3-4 short bullet strings
- "missingSkills": 3-4 skills or keywords to add
- "improvements": 3-5 concrete resume bullet/formatting fixes
${targetContext}`;

  return generateStructuredJson({
    userId: actor.id,
    prompt,
    schema: resumeAnalysisSchema,
    pdfUrl: latestResume.fileKey,
    cacheKey: cleanedTarget ? undefined : `ai:resume:${latestResume.id}:general`,
    cacheTtlSeconds: 3600,
  });
}

export async function deleteResumeAction(resumeId: string) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'STUDENT') {
    return { success: false as const, error: 'Only students can delete resumes.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  const owned = await db.query.resumes.findFirst({
    where: and(eq(resumes.id, resumeId), eq(resumes.studentId, actor.id)),
  });

  if (!owned) {
    return { success: false as const, error: 'Resume not found.' };
  }

  const linkedApp = await db.query.applications.findFirst({
    where: eq(applications.resumeId, resumeId),
  });

  if (linkedApp) {
    return {
      success: false as const,
      error: 'This resume is attached to a submitted application and cannot be deleted.',
    };
  }

  await db.delete(resumes).where(eq(resumes.id, resumeId));

  revalidatePath('/student/profile');
  revalidatePath('/student/dashboard');
  revalidatePath('/student/drives');
  return { success: true as const };
}
