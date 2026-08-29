import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { updateTaskStatus } from '@/lib/services/tasks';
import { TaskStatus } from '@prisma/client';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { tenantId: string; taskId: string } }
) {
  const { tenantId, taskId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { status } = body;

    if (!status || !['OPEN', 'COMPLETED', 'CANCELLED'].includes(status)) {
      return NextResponse.json({ error: 'Valid status (OPEN, COMPLETED, CANCELLED) is required' }, { status: 400 });
    }

    const task = await updateTaskStatus(tenantId, taskId, status as TaskStatus);
    return NextResponse.json({ success: true, task });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update task status' }, { status: 400 });
  }
}
