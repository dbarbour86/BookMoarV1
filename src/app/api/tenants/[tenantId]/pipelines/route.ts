import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { listPipelines, createPipeline } from '@/lib/services/pipelines';

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  const pipelines = await listPipelines(tenantId);
  return NextResponse.json({ pipelines });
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
    const { name, isDefault, stages } = body;

    if (!name) {
      return NextResponse.json({ error: 'name is required' }, { status: 400 });
    }

    const pipeline = await createPipeline(tenantId, { name, isDefault, stages });
    return NextResponse.json({ success: true, pipeline });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create pipeline' }, { status: 500 });
  }
}
