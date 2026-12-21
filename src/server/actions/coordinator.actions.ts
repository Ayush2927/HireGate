'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '../db';
import {
  applications,
  auditLogs,
  driveRounds,
  drives,
  notifications,
  roundResults,
} from '../db/schema';
import { authorize } from '../auth/rbac';
import { getCurrentUser } from '../auth/session';
import { DEMO_READ_ONLY_ERROR, isDemoEmail } from '@/lib/demo-guard';

const updateRoundSchema = z.object({
  applicationId: z.string().uuid(),
  roundId: z.string().uuid(),
  result: z.enum(['PENDING', 'PASSED', 'FAILED', 'ABSENT']),
});

export async function updateRoundResultAction(input: {
  applicationId: string;
  roundId: string;
  result: 'PENDING' | 'PASSED' | 'FAILED' | 'ABSENT';
}) {
  const actor = await getCurrentUser();
  if (!actor) {
    return { success: false as const, error: 'You must be logged in.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  authorize(actor, 'UPLOAD_ROUND_RESULTS', 'ROUND_RESULT');

  const parsed = updateRoundSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: 'Invalid round result payload.' };
  }

  const { applicationId, roundId, result } = parsed.data;

  const appRecord = await db.query.applications.findFirst({
    where: eq(applications.id, applicationId),
    with: {
      drive: {
        with: {
          company: true,
          rounds: true,
          coordinators: true,
        },
      },
    },
  });

  if (!appRecord || appRecord.drive.collegeId !== actor.collegeId) {
    return { success: false as const, error: 'Application not found.' };
  }

  const roundRecord = appRecord.drive.rounds.find((r) => r.id === roundId);
  if (!roundRecord) {
    return { success: false as const, error: 'Round does not belong to this drive.' };
  }

  if (
    actor.role === 'COORDINATOR' &&
    !appRecord.drive.coordinators.some((c) => c.userId === actor.id)
  ) {
    return { success: false as const, error: 'You are not assigned to this drive.' };
  }

  await db.transaction(async (tx) => {
    const existing = await tx.query.roundResults.findFirst({
      where: and(
        eq(roundResults.applicationId, applicationId),
        eq(roundResults.roundId, roundId)
      ),
    });

    await tx
      .insert(roundResults)
      .values({
        applicationId,
        roundId,
        result,
        updatedBy: actor.id,
      })
      .onConflictDoUpdate({
        target: [roundResults.applicationId, roundResults.roundId],
        set: {
          result,
          updatedBy: actor.id,
          updatedAt: new Date(),
        },
      });

    if (result === 'FAILED' || result === 'ABSENT') {
      await tx
        .update(applications)
        .set({ status: 'REJECTED' })
        .where(eq(applications.id, applicationId));
    } else if (result === 'PASSED') {
      const round = await tx.query.driveRounds.findFirst({
        where: eq(driveRounds.id, roundId),
      });
      if (round) {
        await tx
          .update(applications)
          .set({ status: 'SHORTLISTED' })
          .where(eq(applications.id, applicationId));
      }
    }

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'round_result',
      entityId: `${applicationId}:${roundId}`,
      action: 'UPDATE_ROUND_RESULT',
      diff: {
        before: existing?.result ?? 'PENDING',
        after: result,
      },
    });

    if (result !== 'PENDING') {
      const outcomeMsg =
        result === 'PASSED'
          ? `Congratulations! You passed ${roundRecord.name} for ${appRecord.drive.title}.`
          : result === 'FAILED'
          ? `You were not shortlisted after ${roundRecord.name} for ${appRecord.drive.title}.`
          : `You were marked absent for ${roundRecord.name} (${appRecord.drive.title}).`;

      await tx
        .insert(notifications)
        .values({
          userId: appRecord.studentId,
          type: 'ROUND_RESULT',
          refId: `${applicationId}:${roundId}:${result}`,
          payload: {
            driveId: appRecord.driveId,
            companyName: appRecord.drive.company.name,
            driveTitle: appRecord.drive.title,
            senderName: actor.name,
            senderEmail: actor.email,
            title: `${roundRecord.name}: ${result}`,
            message: outcomeMsg,
          },
        })
        .onConflictDoNothing();
    }
  });

  revalidatePath('/coordinator/rounds');
  revalidatePath('/coordinator/attendance');
  revalidatePath('/coordinator/results');
  revalidatePath('/recruiter/dashboard');
  revalidatePath('/recruiter/interviews');
  revalidatePath('/student/applications');
  revalidatePath('/student/notifications');
  return { success: true as const };
}

const bulkRoundSchema = z.object({
  driveId: z.string().uuid(),
  roundId: z.string().uuid(),
  rows: z
    .array(
      z.object({
        rollNo: z.string().trim().min(1),
        result: z.enum(['PENDING', 'PASSED', 'FAILED', 'ABSENT']),
      })
    )
    .min(1)
    .max(1000),
});

export async function bulkUploadRoundResultsAction(input: {
  driveId: string;
  roundId: string;
  rows: { rollNo: string; result: 'PENDING' | 'PASSED' | 'FAILED' | 'ABSENT' }[];
}) {
  const actor = await getCurrentUser();
  if (!actor) {
    return { success: false as const, error: 'You must be logged in.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  authorize(actor, 'UPLOAD_ROUND_RESULTS', 'ROUND_RESULT');

  const parsed = bulkRoundSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: 'Invalid CSV rows payload.' };
  }

  const { driveId, roundId, rows } = parsed.data;

  const drive = await db.query.drives.findFirst({
    where: and(eq(drives.id, driveId), eq(drives.collegeId, actor.collegeId)),
    with: {
      company: true,
      rounds: true,
      coordinators: true,
      applications: {
        with: { student: true },
      },
    },
  });

  if (!drive) {
    return { success: false as const, error: 'Drive not found.' };
  }

  const roundRecord = drive.rounds.find((r) => r.id === roundId);
  if (!roundRecord) {
    return { success: false as const, error: 'Round does not belong to this drive.' };
  }

  if (
    actor.role === 'COORDINATOR' &&
    !drive.coordinators.some((c) => c.userId === actor.id)
  ) {
    return { success: false as const, error: 'You are not assigned to this drive.' };
  }

  const appByRollNo = new Map(
    drive.applications.map((a) => [a.student.rollNo.trim().toUpperCase(), a])
  );

  const skippedRollNos: string[] = [];
  let updatedCount = 0;

  await db.transaction(async (tx) => {
    for (const row of rows) {
      const normalizedRoll = row.rollNo.trim().toUpperCase();
      const appRecord = appByRollNo.get(normalizedRoll);
      if (!appRecord) {
        skippedRollNos.push(normalizedRoll);
        continue;
      }

      await tx
        .insert(roundResults)
        .values({
          applicationId: appRecord.id,
          roundId,
          result: row.result,
          updatedBy: actor.id,
        })
        .onConflictDoUpdate({
          target: [roundResults.applicationId, roundResults.roundId],
          set: {
            result: row.result,
            updatedBy: actor.id,
            updatedAt: new Date(),
          },
        });

      if (row.result === 'FAILED' || row.result === 'ABSENT') {
        await tx
          .update(applications)
          .set({ status: 'REJECTED' })
          .where(eq(applications.id, appRecord.id));
      } else if (row.result === 'PASSED') {
        await tx
          .update(applications)
          .set({ status: 'SHORTLISTED' })
          .where(eq(applications.id, appRecord.id));
      }

      if (row.result !== 'PENDING') {
        const outcomeMsg =
          row.result === 'PASSED'
            ? `Congratulations! You passed ${roundRecord.name} for ${drive.title}.`
            : row.result === 'FAILED'
            ? `You were not shortlisted after ${roundRecord.name} for ${drive.title}.`
            : `You were marked absent for ${roundRecord.name} (${drive.title}).`;

        await tx
          .insert(notifications)
          .values({
            userId: appRecord.studentId,
            type: 'ROUND_RESULT',
            refId: `${appRecord.id}:${roundId}:${row.result}`,
            payload: {
              driveId,
              companyName: drive.company.name,
              driveTitle: drive.title,
              senderName: actor.name,
              senderEmail: actor.email,
              title: `${roundRecord.name}: ${row.result}`,
              message: outcomeMsg,
            },
          })
          .onConflictDoNothing();
      }

      updatedCount += 1;
    }

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'round_result',
      entityId: `${driveId}:${roundId}`,
      action: 'BULK_UPLOAD_ROUND_RESULTS',
      diff: { updatedCount, skippedCount: skippedRollNos.length },
    });
  });

  revalidatePath('/coordinator/rounds');
  revalidatePath('/coordinator/attendance');
  revalidatePath('/coordinator/results');
  revalidatePath('/recruiter/dashboard');
  revalidatePath('/recruiter/interviews');
  revalidatePath('/student/applications');
  revalidatePath('/student/notifications');

  return { success: true as const, updatedCount, skippedRollNos };
}

export async function postAnnouncementAction(input: {
  driveId: string;
  title: string;
  venue: string;
  message: string;
}) {
  const actor = await getCurrentUser();
  if (!actor) {
    return { success: false as const, error: 'You must be logged in.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  authorize(actor, 'UPDATE', 'DRIVE');

  const drive = await db.query.drives.findFirst({
    where: and(eq(drives.id, input.driveId), eq(drives.collegeId, actor.collegeId)),
    with: { coordinators: true, company: true },
  });

  if (!drive) {
    return { success: false as const, error: 'Drive not found.' };
  }

  if (
    actor.role === 'COORDINATOR' &&
    !drive.coordinators.some((c) => c.userId === actor.id)
  ) {
    return { success: false as const, error: 'You are not assigned to this drive.' };
  }

  const apps = await db.query.applications.findMany({
    where: eq(applications.driveId, input.driveId),
    columns: { studentId: true },
  });

  const refId = `${input.driveId}-${Date.now()}`;

  await db.transaction(async (tx) => {
    const recipientIds =
      apps.length > 0 ? apps.map((a) => a.studentId) : [actor.id];

    for (const userId of recipientIds) {
      await tx.insert(notifications).values({
        userId,
        type: 'ROUND_ANNOUNCEMENT',
        refId,
        payload: {
          driveId: input.driveId,
          companyName: drive.company.name,
          driveTitle: drive.title,
          senderName: actor.name,
          senderEmail: actor.email,
          title: input.title.trim(),
          venue: input.venue.trim(),
          message: input.message.trim(),
        },
      });
    }

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'drive',
      entityId: input.driveId,
      action: 'POST_ANNOUNCEMENT',
      diff: { title: input.title, recipients: recipientIds.length },
    });
  });

  revalidatePath('/coordinator/announcements');
  return { success: true as const };
}
