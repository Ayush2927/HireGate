import { eq, and } from 'drizzle-orm';
import { db } from './index';
import {
  colleges,
  companies,
  drives,
  driveRounds,
  driveCoordinators,
  users,
  students,
  applications,
  roundResults,
} from './schema';
import { hashPassword } from '../auth/password';

const DEMO_PASSWORD = 'password123';

async function main() {
  console.log('Seeding HireGate demo data...');

  const passwordHash = hashPassword(DEMO_PASSWORD);

  // 1. College
  let college = await db.query.colleges.findFirst({
    where: eq(colleges.joinCode, 'DEMO-2026'),
  });
  if (!college) {
    college = await db.query.colleges.findFirst({
      where: eq(colleges.emailDomain, 'college.edu'),
    });
  }
  if (!college) {
    [college] = await db
      .insert(colleges)
      .values({
        name: 'Bharati Vidyapeeth College of Engineering',
        emailDomain: 'college.edu',
        joinCode: 'DEMO-2026',
        joinEnabled: true,
      })
      .returning();
  }

  // 2. Companies
  const companyDefs = [
    { name: 'Google', website: 'https://careers.google.com' },
    { name: 'Microsoft', website: 'https://careers.microsoft.com' },
    { name: 'Atlassian', website: 'https://www.atlassian.com/company/careers' },
    { name: 'Razorpay', website: 'https://razorpay.com/jobs' },
  ];

  const companyMap = new Map<string, string>();
  for (const c of companyDefs) {
    let row = await db.query.companies.findFirst({
      where: and(eq(companies.collegeId, college.id), eq(companies.name, c.name)),
    });
    if (!row) {
      [row] = await db
        .insert(companies)
        .values({ collegeId: college.id, name: c.name, website: c.website })
        .returning();
    }
    companyMap.set(c.name, row.id);
  }

  // 3. Core Demo Accounts (matching src/app/login/page.tsx)
  const ensureUser = async (input: {
    email: string;
    name: string;
    role: 'STUDENT' | 'ADMIN' | 'COORDINATOR' | 'RECRUITER';
    companyId?: string | null;
  }) => {
    let user = await db.query.users.findFirst({
      where: eq(users.email, input.email),
    });
    if (!user) {
      [user] = await db
        .insert(users)
        .values({
          collegeId: college.id,
          email: input.email,
          name: input.name,
          role: input.role,
          companyId: input.companyId ?? null,
          passwordHash,
          tokenVersion: 0,
        })
        .returning();
    }
    return user;
  };

  const admin = await ensureUser({
    email: 'tpo.admin@college.edu',
    name: 'Dr. Priya Kulkarni (TPO)',
    role: 'ADMIN',
  });

  const coordinator = await ensureUser({
    email: 'coordinator@college.edu',
    name: 'Rohan Deshmukh',
    role: 'COORDINATOR',
  });

  await ensureUser({
    email: 'recruiter@google.com',
    name: 'Ananya Verma',
    role: 'RECRUITER',
    companyId: companyMap.get('Google')!,
  });

  // 4. Students (including primary demo student ayush@college.edu)
  const studentDefs = [
    {
      email: 'ayush@college.edu',
      name: 'Ayush Mahapatro',
      rollNo: '23BCS041',
      branch: 'CSE',
      batch: 2027,
      cgpa: '9.47',
      activeBacklogs: 0,
      tenth: '94.20',
      twelfth: '89.50',
      verified: true,
      placed: false,
      placedTier: null as string | null,
    },
    {
      email: 'sneha.patil@college.edu',
      name: 'Sneha Patil',
      rollNo: '23BCS018',
      branch: 'CSE',
      batch: 2027,
      cgpa: '8.92',
      activeBacklogs: 0,
      tenth: '92.00',
      twelfth: '88.00',
      verified: true,
      placed: true,
      placedTier: 'Dream',
    },
    {
      email: 'aarav.sharma@college.edu',
      name: 'Aarav Sharma',
      rollNo: '23BIT012',
      branch: 'IT',
      batch: 2027,
      cgpa: '8.35',
      activeBacklogs: 0,
      tenth: '89.00',
      twelfth: '84.50',
      verified: true,
      placed: true,
      placedTier: 'Tier-1',
    },
    {
      email: 'meera.iyer@college.edu',
      name: 'Meera Iyer',
      rollNo: '23BEC027',
      branch: 'ECE',
      batch: 2027,
      cgpa: '7.85',
      activeBacklogs: 0,
      tenth: '87.00',
      twelfth: '82.00',
      verified: true,
      placed: false,
      placedTier: null,
    },
    {
      email: 'kabir.nair@college.edu',
      name: 'Kabir Nair',
      rollNo: '23BME009',
      branch: 'MECH',
      batch: 2027,
      cgpa: '7.20',
      activeBacklogs: 1,
      tenth: '81.00',
      twelfth: '76.50',
      verified: false,
      placed: false,
      placedTier: null,
    },
    {
      email: 'diya.joshi@college.edu',
      name: 'Diya Joshi',
      rollNo: '23BCS055',
      branch: 'CSE',
      batch: 2027,
      cgpa: '8.64',
      activeBacklogs: 0,
      tenth: '91.50',
      twelfth: '86.00',
      verified: true,
      placed: false,
      placedTier: null,
    },
  ];

  const studentUserIds = new Map<string, string>();
  for (const s of studentDefs) {
    const u = await ensureUser({ email: s.email, name: s.name, role: 'STUDENT' });
    studentUserIds.set(s.email, u.id);

    const existing = await db.query.students.findFirst({
      where: eq(students.userId, u.id),
    });
    if (!existing) {
      await db.insert(students).values({
        userId: u.id,
        rollNo: s.rollNo,
        branch: s.branch,
        batch: s.batch,
        cgpa: s.cgpa,
        activeBacklogs: s.activeBacklogs,
        tenthPercentage: s.tenth,
        twelfthPercentage: s.twelfth,
        verifiedAt: s.verified ? new Date() : null,
        verifiedBy: s.verified ? admin.id : null,
        placementStatus: s.placed ? 'PLACED' : 'UNPLACED',
        placedTier: s.placedTier,
      });
    }
  }

  // 5. Drives + Rounds + Coordinator Assignment
  const nextMonth = new Date(Date.now() + 21 * 24 * 60 * 60 * 1000);
  const driveDefs = [
    {
      company: 'Google',
      title: 'Software Engineer Intern / FTE',
      description: 'Build distributed backend systems, APIs, and scalable web services with Google Engineering teams.',
      ctc: '32.00',
      tier: 'Dream',
      rules: {
        all: [
          { field: 'cgpa', op: 'gte', value: 7.5 },
          { field: 'active_backlogs', op: 'lte', value: 0 },
          { field: 'branch', op: 'in', value: ['CSE', 'IT', 'ECE'] },
        ],
      },
      rounds: ['Resume Shortlisting', 'Online Assessment', 'Technical Interview 1', 'Technical Interview 2', 'HR Interview'],
    },
    {
      company: 'Microsoft',
      title: 'SDE-1 (Full-Stack)',
      description: 'Full-stack product engineering across Azure developer tooling and React/TypeScript experiences.',
      ctc: '24.00',
      tier: 'Dream',
      rules: {
        all: [
          { field: 'cgpa', op: 'gte', value: 7.0 },
          { field: 'active_backlogs', op: 'lte', value: 0 },
          { field: 'branch', op: 'in', value: ['CSE', 'IT', 'CE'] },
        ],
      },
      rounds: ['Resume Shortlisting', 'Coding Assessment', 'System Design & DSA', 'Hiring Manager Round'],
    },
    {
      company: 'Atlassian',
      title: 'Backend Engineer',
      description: 'Work on high-throughput collaboration APIs backed by PostgreSQL and event-driven microservices.',
      ctc: '18.50',
      tier: 'Tier-1',
      rules: {
        all: [
          { field: 'cgpa', op: 'gte', value: 7.5 },
          { field: 'active_backlogs', op: 'lte', value: 0 },
          { field: 'branch', op: 'in', value: ['CSE', 'IT', 'ECE'] },
        ],
      },
      rounds: ['Resume Shortlisting', 'Online Assessment', 'Technical Interview', 'Values Interview'],
    },
    {
      company: 'Razorpay',
      title: 'Associate Software Engineer',
      description: 'Develop payment orchestration, webhook reliability, and merchant analytics dashboards.',
      ctc: '12.00',
      tier: 'Tier-2',
      rules: {
        all: [
          { field: 'cgpa', op: 'gte', value: 6.5 },
          { field: 'active_backlogs', op: 'lte', value: 0 },
          { field: 'branch', op: 'in', value: ['CSE', 'IT', 'ECE', 'EE', 'MECH'] },
        ],
      },
      rounds: ['Resume Shortlisting', 'Aptitude & Coding', 'Technical Interview', 'HR Interview'],
    },
  ];

  const driveMap = new Map<string, { id: string; firstRoundId: string }>();
  for (const d of driveDefs) {
    const companyId = companyMap.get(d.company)!;
    const drive = await db.query.drives.findFirst({
      where: and(eq(drives.collegeId, college.id), eq(drives.title, d.title)),
      with: { rounds: true },
    });

    if (!drive) {
      const [inserted] = await db
        .insert(drives)
        .values({
          collegeId: college.id,
          companyId,
          title: d.title,
          description: d.description,
          ctc: d.ctc,
          tier: d.tier,
          deadline: nextMonth,
          eligibilityRules: d.rules,
          status: 'PUBLISHED',
          createdBy: admin.id,
        })
        .returning();

      const insertedRounds = await db
        .insert(driveRounds)
        .values(d.rounds.map((name, idx) => ({ driveId: inserted.id, name, sequence: idx + 1 })))
        .returning();

      await db
        .insert(driveCoordinators)
        .values({ driveId: inserted.id, userId: coordinator.id })
        .onConflictDoNothing();

      driveMap.set(d.company, { id: inserted.id, firstRoundId: insertedRounds[0].id });
    } else {
      driveMap.set(d.company, {
        id: drive.id,
        firstRoundId: drive.rounds[0]?.id ?? '',
      });
    }
  }

  // 6. Sample Applications for Google Drive (so Recruiter/Coordinator portals look populated)
  const googleDrive = driveMap.get('Google')!;
  const appSeeds = [
    { email: 'ayush@college.edu', status: 'SHORTLISTED' as const, round: 'PASSED' as const },
    { email: 'sneha.patil@college.edu', status: 'OFFERED' as const, round: 'PASSED' as const },
    { email: 'diya.joshi@college.edu', status: 'IN_PROGRESS' as const, round: 'PENDING' as const },
    { email: 'meera.iyer@college.edu', status: 'APPLIED' as const, round: 'PENDING' as const },
  ];

  for (const a of appSeeds) {
    const sId = studentUserIds.get(a.email)!;
    const existingApp = await db.query.applications.findFirst({
      where: and(eq(applications.studentId, sId), eq(applications.driveId, googleDrive.id)),
    });
    if (!existingApp) {
      const sRow = await db.query.students.findFirst({ where: eq(students.userId, sId) });
      const [createdApp] = await db
        .insert(applications)
        .values({
          studentId: sId,
          driveId: googleDrive.id,
          profileSnapshot: sRow ?? {},
          status: a.status,
          idempotencyKey: `seed-${sId}-${googleDrive.id}`,
        })
        .returning();

      if (googleDrive.firstRoundId) {
        await db
          .insert(roundResults)
          .values({
            applicationId: createdApp.id,
            roundId: googleDrive.firstRoundId,
            result: a.round,
            updatedBy: coordinator.id,
          })
          .onConflictDoNothing();
      }
    }
  }

  console.log('Seed complete! Demo password for all accounts: password123');
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  });
