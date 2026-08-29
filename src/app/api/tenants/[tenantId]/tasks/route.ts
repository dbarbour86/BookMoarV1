import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { listTasks, createTask } from '@/lib/services/tasks';
import { TaskStatus } from '@prisma/client';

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
  const status = (searchParams.get('status') as TaskStatus) || undefined;

  const tasks = await listTasks(tenantId, { contactId, opportunityId, status });
  return NextResponse.json({ tasks });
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
    const { title, description, dueAt, contactId, opportunityId, assignedUserId } = body;

    if (!title) {
      return NextResponse.json({ error: 'title is required' }, { status: 400 });
    }

    const task = await createTask(tenantId, {
      title,
      description,
      dueAt,
      contactId,
      opportunityId,
      assignedUserId,
    });

    return NextResponse.json({ success: true, task });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create task' }, { status: 400 });
  }
}
