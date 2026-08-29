import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { getOpportunityById } from '@/lib/services/opportunities';

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string; opportunityId: string } }
) {
  const { tenantId, opportunityId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  const opportunity = await getOpportunityById(tenantId, opportunityId);
  if (!opportunity) {
    return NextResponse.json({ error: 'Opportunity not found' }, { status: 404 });
  }

  return NextResponse.json({ opportunity });
}
