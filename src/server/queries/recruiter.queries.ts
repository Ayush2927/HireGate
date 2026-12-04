import { desc, eq, and } from 'drizzle-orm';
import { db } from '../db';
import { applications, companies, drives, users } from '../db/schema';
import { getCurrentUser } from '../auth/session';

export interface RecruiterCandidateItem {
  applicationId: string;
  studentUserId: string;
  driveId: string;
  driveTitle: string;
  driveTier: string;
  companyName: string;
  name: string;
  email: string;
  rollNo: string;
  branch: string;
  cgpa: number;
  status: string;
  appliedOn: string;
}

export interface RecruiterDriveItem {
  id: string;
  title: string;
  companyName: string;
  tier: string;
  ctcFormatted: string;
  status: string;
  deadlineLabel: string;
  applicantCount: number;
  shortlistedCount: number;
  offeredCount: number;
}

export async function requireRecruiterUser() {
  const user = await getCurrentUser();
  if (!user || (user.role !== 'RECRUITER' && user.role !== 'ADMIN')) {
    return null;
  }
  return user;
}

export async function getRecruiterWorkspaceData(
  collegeId: string,
  companyId: string | null
): Promise<{
  companyName: string | null;
  companyWebsite: string | null;
  drives: RecruiterDriveItem[];
  candidates: RecruiterCandidateItem[];
}> {
  const whereClause = companyId
    ? and(eq(drives.collegeId, collegeId), eq(drives.companyId, companyId))
    : eq(drives.collegeId, collegeId);

  const driveRows = await db.query.drives.findMany({
    where: whereClause,
    with: {
      company: true,
      applications: {
        with: {
          student: {
            with: {
              user: true,
            },
          },
        },
        orderBy: (a, { desc: descFn }) => [descFn(a.appliedAt)],
      },
    },
    orderBy: [desc(drives.createdAt)],
  });

  const company = companyId
    ? await db.query.companies.findFirst({ where: eq(companies.id, companyId) })
    : driveRows[0]?.company ?? null;

  const formattedDrives: RecruiterDriveItem[] = driveRows.map((d) => ({
    id: d.id,
    title: d.title,
    companyName: d.company.name,
    tier: d.tier,
    ctcFormatted: `₹ ${Number(d.ctc).toFixed(1)} LPA`,
    status: d.status,
    deadlineLabel: d.deadline.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
    applicantCount: d.applications.length,
    shortlistedCount: d.applications.filter(
      (a) => a.status === 'SHORTLISTED' || a.status === 'IN_PROGRESS'
    ).length,
    offeredCount: d.applications.filter((a) => a.status === 'OFFERED').length,
  }));

  const candidates: RecruiterCandidateItem[] = [];
  for (const d of driveRows) {
    for (const app of d.applications) {
      candidates.push({
        applicationId: app.id,
        studentUserId: app.studentId,
        driveId: d.id,
        driveTitle: d.title,
        driveTier: d.tier,
        companyName: d.company.name,
        name: app.student.user.name,
        email: app.student.user.email,
        rollNo: app.student.rollNo,
        branch: app.student.branch,
        cgpa: Number(app.student.cgpa),
        status: app.status,
        appliedOn: app.appliedAt.toLocaleDateString('en-IN', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      });
    }
  }

  return {
    companyName: company?.name ?? null,
    companyWebsite: company?.website ?? null,
    drives: formattedDrives,
    candidates,
  };
}

export async function getRecruiterCandidateDetail(
  collegeId: string,
  companyId: string | null,
  studentUserId: string
) {
  const user = await db.query.users.findFirst({
    where: and(eq(users.id, studentUserId), eq(users.collegeId, collegeId)),
    with: {
      student: {
        with: {
          resumes: { orderBy: (r, { desc: dFn }) => [dFn(r.version)] },
          applications: {
            with: { drive: { with: { company: true } } },
            orderBy: [desc(applications.appliedAt)],
          },
        },
      },
    },
  });

  if (!user || !user.student) return null;

  const scopedApps = companyId
    ? user.student.applications.filter((a) => a.drive.companyId === companyId)
    : user.student.applications;

  if (companyId && scopedApps.length === 0) {
    return null;
  }

  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    rollNo: user.student.rollNo,
    branch: user.student.branch,
    batch: user.student.batch,
    cgpa: Number(user.student.cgpa),
    activeBacklogs: user.student.activeBacklogs,
    tenthPercentage: user.student.tenthPercentage
      ? `${Number(user.student.tenthPercentage).toFixed(1)}%`
      : '—',
    twelfthPercentage: user.student.twelfthPercentage
      ? `${Number(user.student.twelfthPercentage).toFixed(1)}%`
      : '—',
    isVerified: Boolean(user.student.verifiedAt),
    resumes: user.student.resumes.map((r) => ({
      id: r.id,
      version: r.version,
      fileUrl: r.fileKey,
      createdAt: r.createdAt.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    })),
    applications: scopedApps.map((a) => ({
      id: a.id,
      driveId: a.driveId,
      driveTitle: a.drive.title,
      companyName: a.drive.company.name,
      tier: a.drive.tier,
      status: a.status,
      appliedOn: a.appliedAt.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
    })),
  };
}
