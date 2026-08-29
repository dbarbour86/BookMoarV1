import { NextRequest, NextResponse } from 'next/server';
import { isAuthorizedForTenant } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { WorkflowStepType } from '@prisma/client';

export async function GET(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isAuth = await isAuthorizedForTenant(tenantId);
  if (!isAuth) {
    return NextResponse.json({ error: 'Unauthorized for this tenant' }, { status: 403 });
  }

  const workflows = await prisma.workflow.findMany({
    where: { tenantId },
    include: {
      triggers: true,
      steps: {
        orderBy: { position: 'asc' },
      },
      executions: {
        take: 5,
        orderBy: { startedAt: 'desc' },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  return NextResponse.json({ tenantId, workflows });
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
    const { name, description, triggerType, steps } = body;

    if (!name || !triggerType) {
      return NextResponse.json({ error: 'Name and triggerType are required' }, { status: 400 });
    }

    const newWorkflow = await prisma.workflow.create({
      data: {
        tenantId,
        name,
        description: description || '',
        triggerType,
        enabled: true,
        triggers: {
          create: [
            {
              tenantId,
              triggerType,
              config: {},
            },
          ],
        },
        steps: {
          create: Array.isArray(steps)
            ? steps.map((s: any, idx: number) => ({
                tenantId,
                stepType: (s.stepType as WorkflowStepType) || WorkflowStepType.ACTION,
                position: idx + 1,
                config: s.config || {},
              }))
            : [],
        },
      },
      include: {
        triggers: true,
        steps: true,
      },
    });

    return NextResponse.json({ success: true, workflow: newWorkflow });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to create workflow' }, { status: 500 });
  }
}
