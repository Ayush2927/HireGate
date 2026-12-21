'use server';

import { getCurrentUser } from '../auth/session';
import { applyToDrive, type ApplyResult } from '../services/application.service';
import { revalidatePath } from 'next/cache';
import { checkAuthRateLimit } from '../redis';
import { DEMO_READ_ONLY_ERROR, isDemoEmail } from '@/lib/demo-guard';

/**
 * Server Action: Submit Application to a Drive.
 * Triggered when a student clicks "Apply Now" on the UI.
 */
export async function applyToDriveAction(
  driveId: string,
  resumeId?: string,
  idempotencyKey?: string
): Promise<ApplyResult> {
  // 1. Authenticate the caller & verify tokenVersion
  const user = await getCurrentUser();
  if (!user) {
    return {
      success: false,
      error: {
        code: 'NOT_VERIFIED',
        message: 'You must be logged in to apply.',
      },
    };
  }
  if (isDemoEmail(user.email)) {
    return {
      success: false,
      error: {
        code: 'INELIGIBLE',
        message: DEMO_READ_ONLY_ERROR,
      },
    };
  }

  const rate = await checkAuthRateLimit(`apply:${user.id}`)

  if (!rate.allowed) {
    return {
      success: false,
      error: {
        code: 'INELIGIBLE',
        message: 'Too many applications. Try again in a minute'
      }
    }
  }

  // 2. Call the concurrency-safe transactional backend service
  const result = await applyToDrive({
    studentId: user.id,
    driveId,
    resumeId,
    idempotencyKey,
  });

  // 3. If successful, instantly purge stale cache so the UI updates
  if (result.success) {
    revalidatePath('/drives');
    revalidatePath('/applications');
  }

  return result;
}

