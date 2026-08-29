import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { updateOpportunityStatus } from '@/lib/services/opportunities';

export async function POST(
  req: NextRequest,
  { params }: { params: { tenantId: string; opportunityId: string } }
) {
  const { tenantId, opportunityId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { status, lostReason } = body; // 'OPEN', 'WON', 'LOST'

    if (!status || !['OPEN', 'WON', 'LOST'].includes(status)) {
      return NextResponse.json({ error: 'Valid status (OPEN, WON, LOST) is required' }, { status: 400 });
    }

    const updated = await updateOpportunityStatus(tenantId, opportunityId, status, lostReason);
    return NextResponse.json({ success: true, opportunity: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update opportunity status' }, { status: 400 });
  }
}
