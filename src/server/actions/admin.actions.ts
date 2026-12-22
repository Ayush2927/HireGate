'use server';

import { and, eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { db } from '../db';
import { auditLogs, colleges, companies, driveCoordinators, drives, users } from '../db/schema';
import { hashPassword } from '../auth/password';
import { authorize } from '../auth/rbac';
import { getCurrentUser } from '../auth/session';
import { createDrive, publishDrive } from '../services/drive.service';
import { generateStructuredJson } from '../ai/gemini';
import { DEMO_READ_ONLY_ERROR, isDemoEmail } from '@/lib/demo-guard';
import { generateJoinCode } from '@/lib/join-code';

const createCompanySchema = z.object({
  name: z.string().trim().min(2, 'Company name is required.'),
  website: z.string().trim().optional(),
});

export async function createCompanyAction(input: {
  name: string;
  website?: string;
}) {
  const actor = await getCurrentUser();
  if (!actor) {
    return { success: false as const, error: 'You must be logged in.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  authorize(actor, 'CREATE', 'COMPANY');

  const parsed = createCompanySchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? 'Invalid company data.',
    };
  }

  const [created] = await db.transaction(async (tx) => {
    const [company] = await tx
      .insert(companies)
      .values({
        collegeId: actor.collegeId,
        name: parsed.data.name,
        website: parsed.data.website || null,
      })
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'company',
      entityId: company.id,
      action: 'CREATE_COMPANY',
      diff: { name: company.name, website: company.website },
    });

    return [company];
  });

  revalidatePath('/admin/companies');
  revalidatePath('/admin/drives/new');
  return { success: true as const, company: created };
}

export async function createAndPublishDriveAction(input: {
  companyId?: string;
  newCompanyName?: string;
  title: string;
  description: string;
  ctc: number;
  tier: string;
  deadlineIso: string;
  minCgpa: number;
  maxBacklogs: number;
  branches: string[];
  rounds: string[];
  publishImmediately: boolean;
}) {
  const actor = await getCurrentUser();
  if (!actor) {
    return { success: false as const, error: 'You must be logged in.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  authorize(actor, 'CREATE', 'DRIVE');

  let companyId = input.companyId;
  if (!companyId && input.newCompanyName?.trim()) {
    const existing = await db.query.companies.findFirst({
      where: eq(companies.name, input.newCompanyName.trim()),
    });
    if (existing && existing.collegeId === actor.collegeId) {
      companyId = existing.id;
    } else {
      const companyRes = await createCompanyAction({
        name: input.newCompanyName.trim(),
      });
      if (!companyRes.success) {
        return { success: false as const, error: companyRes.error };
      }
      companyId = companyRes.company.id;
    }
  }

  if (!companyId) {
    return {
      success: false as const,
      error: 'Please select or enter a company name.',
    };
  }

  const deadline = new Date(input.deadlineIso);
  if (Number.isNaN(deadline.getTime())) {
    return { success: false as const, error: 'Invalid deadline date.' };
  }

  const createRes = await createDrive(actor, {
    companyId,
    title: input.title,
    description: input.description,
    ctc: input.ctc,
    tier: input.tier,
    deadline,
    eligibilityRules: {
      all: [
        { field: 'branch', op: 'in', value: input.branches },
        { field: 'cgpa', op: 'gte', value: input.minCgpa },
        { field: 'active_backlogs', op: 'lte', value: input.maxBacklogs },
      ],
    },
    rounds: input.rounds,
  });

  if (!createRes.success || !createRes.drive) {
    return {
      success: false as const,
      error: createRes.error ?? 'Failed to create drive.',
    };
  }

  if (input.publishImmediately) {
    const pubRes = await publishDrive(actor, createRes.drive.id);
    if (!pubRes.success) {
      return {
        success: false as const,
        error: pubRes.error ?? 'Drive created as draft, but publishing failed.',
      };
    }
  }

  revalidatePath('/admin/drives');
  revalidatePath('/admin/dashboard');
  revalidatePath('/student/dashboard');
  revalidatePath('/student/drives');
  return { success: true as const, driveId: createRes.drive.id };
}

const createStaffSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required.'),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.'),
  role: z.enum(['COORDINATOR', 'RECRUITER', 'ADMIN']),
  companyId: z.string().uuid().optional().or(z.literal('')),
});

const domainSchema = z
  .string()
  .trim()
  .toLowerCase()
  .transform((v) => v.replace(/^@+/, ''))
  .refine(
    (v) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(v),
    'Enter a valid domain name (e.g. college.edu or mit.edu.in).'
  );

/**
 * Admin-only action to regenerate the college's Student Join Code.
 */
export async function regenerateJoinCodeAction() {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'ADMIN') {
    return {
      success: false as const,
      error: 'Only Admins can regenerate the join code.',
    };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  const current = await db.query.colleges.findFirst({
    where: eq(colleges.id, actor.collegeId),
    columns: { name: true, joinCode: true },
  });
  if (!current) {
    return { success: false as const, error: 'College workspace not found.' };
  }

  let nextCode = generateJoinCode(current.name);
  for (let i = 0; i < 5; i++) {
    const taken = await db.query.colleges.findFirst({
      where: eq(colleges.joinCode, nextCode),
      columns: { id: true },
    });
    if (!taken) break;
    nextCode = generateJoinCode(current.name);
  }

  await db.transaction(async (tx) => {
    await tx
      .update(colleges)
      .set({ joinCode: nextCode })
      .where(eq(colleges.id, actor.collegeId));

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'college',
      entityId: actor.collegeId,
      action: 'REGENERATE_JOIN_CODE',
      diff: { from: current.joinCode, to: nextCode },
    });
  });

  revalidatePath('/admin/settings');
  revalidatePath('/admin/audit-logs');
  return { success: true as const, joinCode: nextCode };
}

/**
 * Admin-only action to pause or resume student self-registration via Join Code.
 */
export async function toggleJoinEnabledAction(enabled: boolean) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'ADMIN') {
    return {
      success: false as const,
      error: 'Only Admins can update signup settings.',
    };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  await db.transaction(async (tx) => {
    await tx
      .update(colleges)
      .set({ joinEnabled: enabled })
      .where(eq(colleges.id, actor.collegeId));

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'college',
      entityId: actor.collegeId,
      action: enabled ? 'ENABLE_JOIN_CODE' : 'PAUSE_JOIN_CODE',
      diff: { joinEnabled: enabled },
    });
  });

  revalidatePath('/admin/settings');
  revalidatePath('/admin/audit-logs');
  return { success: true as const, joinEnabled: enabled };
}

/**
 * Admin-only action to update the institution's optional email domain metadata.
 */
export async function updateCollegeDomainAction(domainInput: string) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'ADMIN') {
    return {
      success: false as const,
      error: 'Only Admins can update institutional domain settings.',
    };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  const parsed = domainSchema.safeParse(domainInput);
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? 'Invalid email domain.',
    };
  }

  const nextDomain = parsed.data;

  const existing = await db.query.colleges.findFirst({
    where: eq(colleges.emailDomain, nextDomain),
  });
  if (existing && existing.id !== actor.collegeId) {
    return {
      success: false as const,
      error: `@${nextDomain} is already registered to another institution.`,
    };
  }

  await db.transaction(async (tx) => {
    const current = await tx.query.colleges.findFirst({
      where: eq(colleges.id, actor.collegeId),
    });

    await tx
      .update(colleges)
      .set({ emailDomain: nextDomain })
      .where(eq(colleges.id, actor.collegeId));

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'college',
      entityId: actor.collegeId,
      action: 'UPDATE_EMAIL_DOMAIN',
      diff: { from: current?.emailDomain ?? null, to: nextDomain },
    });
  });

  revalidatePath('/admin/settings');
  revalidatePath('/admin/audit-logs');
  return { success: true as const, emailDomain: nextDomain };
}

/**
 * Admin-only account provisioning for Coordinator, Recruiter (linked to companyId), or Admin.
 */
export async function createStaffUserAction(input: {
  name: string;
  email: string;
  password: string;
  role: 'COORDINATOR' | 'RECRUITER' | 'ADMIN';
  companyId?: string;
}) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'ADMIN') {
    return {
      success: false as const,
      error: 'Only Admins can provision staff or recruiter accounts.',
    };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  const parsed = createStaffSchema.safeParse(input);
  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? 'Invalid user details.',
    };
  }

  const { name, email, password, role, companyId } = parsed.data;

  // Staff/Admin/Coordinator accounts inherit actor.collegeId — any valid email works.

  if (role === 'RECRUITER' && !companyId) {
    return {
      success: false as const,
      error: 'Please select a company for this Recruiter account.',
    };
  }

  const existing = await db.query.users.findFirst({
    where: eq(users.email, email),
  });
  if (existing) {
    return {
      success: false as const,
      error: 'An account with this email already exists.',
    };
  }

  const [created] = await db.transaction(async (tx) => {
    const [newUser] = await tx
      .insert(users)
      .values({
        collegeId: actor.collegeId,
        companyId: role === 'RECRUITER' ? companyId! : null,
        email,
        name,
        passwordHash: hashPassword(password),
        role,
        tokenVersion: 0,
      })
      .returning();

    await tx.insert(auditLogs).values({
      actorId: actor.id,
      entity: 'user',
      entityId: newUser.id,
      action: 'PROVISION_USER',
      diff: { email: newUser.email, role: newUser.role, companyId: newUser.companyId },
    });

    return [newUser];
  });

  revalidatePath('/admin/settings');
  revalidatePath('/admin/audit-logs');
  return { success: true as const, userId: created.id };
}

/**
 * Assign or unassign a Coordinator to a specific drive.
 */
export async function toggleDriveCoordinatorAction(input: {
  driveId: string;
  userId: string;
  assign: boolean;
}) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'ADMIN') {
    return { success: false as const, error: 'Unauthorized.' };
  }
  if (isDemoEmail(actor.email)) {
    return { success: false as const, error: DEMO_READ_ONLY_ERROR };
  }

  const [drive, targetUser] = await Promise.all([
    db.query.drives.findFirst({
      where: and(eq(drives.id, input.driveId), eq(drives.collegeId, actor.collegeId)),
    }),
    db.query.users.findFirst({
      where: and(eq(users.id, input.userId), eq(users.collegeId, actor.collegeId)),
    }),
  ]);

  if (!drive || !targetUser) {
    return {
      success: false as const,
      error: 'Drive or coordinator not found in your college.',
    };
  }

  if (input.assign) {
    await db
      .insert(driveCoordinators)
      .values({ driveId: input.driveId, userId: input.userId })
      .onConflictDoNothing();
  } else {
    await db
      .delete(driveCoordinators)
      .where(
        and(
          eq(driveCoordinators.driveId, input.driveId),
          eq(driveCoordinators.userId, input.userId)
        )
      );
  }

  revalidatePath(`/admin/drives/${input.driveId}`);
  revalidatePath('/coordinator/drives');
  revalidatePath('/coordinator/rounds');
  return { success: true as const };
}

const parsedDriveSchema = z.object({
  companyName: z.string().optional(),
  title: z.string().min(2),
  description: z.string().min(5),
  tier: z.enum(['Tier-1', 'Tier-2', 'Dream']),
  ctc: z.number().nonnegative(),
  minCgpa: z.number().min(0).max(10),
  maxBacklogs: z.number().int().min(0),
  allowedBranches: z
    .array(z.enum(['CSE', 'ECE', 'EE', 'IT', 'MECH', 'CIVIL', 'CE', 'CHEMICAL']))
    .min(1),
  rounds: z.array(z.string().min(1)).min(1),
});

export async function parseDriveBriefWithAiAction(rawJdText: string) {
  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'ADMIN') {
    return { success: false as const, error: 'Only admins can use AI drive parsing.' };
  }

  if (rawJdText.trim().length < 20) {
    return { success: false as const, error: 'Paste at least a short job description.' };
  }

  const prompt = `Extract campus placement drive fields from the recruiter text below.
Return ONLY valid JSON with these exact keys:
- "companyName": string (company name if mentioned in the text, else "")
- "title": string (job role title)
- "description": string (clean 2-3 sentence summary)
- "tier": "Tier-1" | "Tier-2" | "Dream" (Dream if CTC >= 20 LPA, Tier-1 if >= 10 LPA, else Tier-2)
- "ctc": number (in LPA, e.g. 18.5; use 8 if not mentioned)
- "minCgpa": number (0 to 10; default 7.0 if not mentioned)
- "maxBacklogs": integer (default 0)
- "allowedBranches": array subset of ["CSE", "ECE", "EE", "IT", "MECH", "CIVIL", "CE", "CHEMICAL"] where CSE = Computer Science & Engineering, ECE = Electronics & Communication Engineering, EE = Electrical Engineering, IT = Information Technology, MECH = Mechanical Engineering, CIVIL = Civil Engineering, CE = Computer Engineering, CHEMICAL = Chemical Engineering (default ["CSE", "IT", "ECE"])
- "rounds": array of interview stage names starting with "Resume Shortlisting" (e.g. ["Resume Shortlisting", "Online Assessment", "Technical Interview", "HR Interview"])

Recruiter Text:
${rawJdText}`;

  return generateStructuredJson({
    userId: actor.id,
    prompt,
    schema: parsedDriveSchema,
  });
}

const insightsSchema = z.object({
  headline: z.string(),
  insights: z.array(z.string()).min(2),
  answer: z.string()

})

export async function askPlacementInsightsAction(input: {
  question?: string
  statsSummary: {
    totalStudents: number,
    verifiedStudents: number,
    placedStudents: number,
    totalApplications: number,
    branchStats: { branch: string, total: number, verified: number, placed: number }[]
  }
}) {

  const actor = await getCurrentUser();
  if (!actor || actor.role !== 'ADMIN') {
    return {
      success: false as const,
      error: "Only Admins can view AI insights"
    }
  }

  const userQuestion = input.question?.trim() || 'Give an executive summary of placement performance, bottlenecks, and recommended actions.'

  const prompt = `You are a college placement analytics advisor. Analyze these anonymized placement statistics (no student PII):
${JSON.stringify(input.statsSummary)}

User Question: ${userQuestion}

Return ONLY valid JSON:
- "headline": 1-line summary
- "insights": 3-4 data-backed bullet points referencing exact numbers and branches
- "answer": direct 2-3 sentence answer to the user's question`

  return generateStructuredJson({
    userId: actor.id,
    prompt,
    schema: insightsSchema
  })

}