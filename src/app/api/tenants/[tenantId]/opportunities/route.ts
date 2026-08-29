import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { isFeatureEnabled } from '@/lib/features/service';
import { listOpportunities, createOpportunity } from '@/lib/services/opportunities';

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  // Check pipeline feature toggle
  const hasPipeline = await isFeatureEnabled(tenantId, 'pipeline');
  if (!hasPipeline) {
    return NextResponse.json({ error: 'Pipeline feature is disabled for this tenant' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const pipelineId = searchParams.get('pipelineId') || undefined;
  const stageId = searchParams.get('stageId') || undefined;
  const status = searchParams.get('status') || undefined;
  const contactId = searchParams.get('contactId') || undefined;

  const opportunities = await listOpportunities(tenantId, {
    pipelineId,
    stageId,
    status,
    contactId,
  });

  return NextResponse.json({ opportunities });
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

  const hasPipeline = await isFeatureEnabled(tenantId, 'pipeline');
  if (!hasPipeline) {
    return NextResponse.json({ error: 'Pipeline feature is disabled for this tenant' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { title, value, currency, source, contactId, pipelineId, stageId } = body;

    if (!title || !pipelineId || !stageId) {
      return NextResponse.json({ error: 'title, pipelineId, and stageId are required' }, { status: 400 });
    }

    const opportunity = await createOpportunity(tenantId, {
      title,
      value,
      currency,
      source,
      contactId,
      pipelineId,
      stageId,
    });

    return NextResponse.json({ success: true, opportunity });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create opportunity' }, { status: 500 });
  }
}
