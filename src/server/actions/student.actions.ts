'use server';

import { eq } from 'drizzle-orm';
import { db } from '../db';
import { resumes } from '../db/schema';
import { getCurrentUser } from '../auth/session';
import {
  getStudentProfile,
  upsertStudentProfile,
  verifyStudentProfile,
  type UpsertStudentProfileInput,
} from '../services/student.service';
import { revalidatePath } from 'next/cache';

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

