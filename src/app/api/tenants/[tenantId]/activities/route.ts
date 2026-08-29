import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { listActivities, logActivity } from '@/lib/services/activities';

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const contactId = searchParams.get('contactId') || undefined;
  const opportunityId = searchParams.get('opportunityId') || undefined;

  const activities = await listActivities(tenantId, { contactId, opportunityId });
  return NextResponse.json({ activities });
}

export async function POST(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { type, title, description, contactId, opportunityId, metadata } = body;

    if (!type || !title) {
      return NextResponse.json({ error: 'type and title are required' }, { status: 400 });
    }

    const activity = await logActivity(tenantId, {
      type,
      title,
      description,
      contactId,
      opportunityId,
      metadata,
    });

    return NextResponse.json({ success: true, activity });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to log activity' }, { status: 500 });
  }
}
