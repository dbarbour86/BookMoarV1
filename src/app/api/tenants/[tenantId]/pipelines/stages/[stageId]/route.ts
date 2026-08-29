import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { deletePipelineStage } from '@/lib/services/pipelines';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { tenantId: string; stageId: string } }
) {
  const { tenantId, stageId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  try {
    await deletePipelineStage(tenantId, stageId);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Stage deletion failed' }, { status: 400 });
  }
}
