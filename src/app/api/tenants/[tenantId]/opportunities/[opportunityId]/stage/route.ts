import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { moveOpportunityStage } from '@/lib/services/opportunities';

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
    const { targetStageId } = body;

    if (!targetStageId) {
      return NextResponse.json({ error: 'targetStageId is required' }, { status: 400 });
    }

    const updated = await moveOpportunityStage(tenantId, opportunityId, targetStageId);
    return NextResponse.json({ success: true, opportunity: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to move stage' }, { status: 400 });
  }
}
