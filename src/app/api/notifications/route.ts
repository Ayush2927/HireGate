import { desc, eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';
import { db } from '@/server/db';
import { notifications } from '@/server/db/schema';
import { getCurrentUser } from '@/server/auth/session';

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ notifications: [] }, { status: 401 });
  }

  const rows = await db.query.notifications.findMany({
    where: eq(notifications.userId, user.id),
    orderBy: [desc(notifications.sentAt)],
    limit: 20,
  });

  const formatted = rows.map((n) => {
    const payload = (n.payload ?? {}) as {
      title?: string;
      venue?: string;
      message?: string;
      companyName?: string;
      driveTitle?: string;
      senderName?: string;
      senderEmail?: string;
    };
    const meta = [payload.companyName, payload.senderName]
      .filter(Boolean)
      .join(' · ');
    return {
      id: n.id,
      title: payload.title || n.type.replace(/_/g, ' '),
      description:
        [meta, payload.venue, payload.message].filter(Boolean).join(' · ') ||
        'Update received',
      time: n.sentAt.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
  });

  return NextResponse.json({ notifications: formatted });
}
