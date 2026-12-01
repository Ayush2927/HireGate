import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/server/auth/session';
import { getStudentProfile } from '@/server/services/student.service';
import { checkAuthRateLimit } from '@/server/redis';
import { createResumeUploadSignature } from '@/server/storage/cloudinary';

export async function POST() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  if (user.role !== 'STUDENT') {
    return NextResponse.json(
      { error: 'Only students can upload resumes.' },
      { status: 403 }
    );
  }

  const profile = await getStudentProfile(user.id);
  if (!profile) {
    return NextResponse.json(
      { error: 'Please save your Academic Passport first before uploading a resume.' },
      { status: 400 }
    );
  }

  const rate = await checkAuthRateLimit(`resume:${user.id}`);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many upload attempts. Try again in a minute.' },
      { status: 429 }
    );
  }

  const signatureData = createResumeUploadSignature(user.id);
  if (!signatureData) {
    return NextResponse.json(
      { error: 'Cloudinary is not configured.' },
      { status: 500 }
    );
  }

  return NextResponse.json(signatureData);
}
