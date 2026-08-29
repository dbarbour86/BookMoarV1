import { NextRequest, NextResponse } from 'next/server';
import { isMasterAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { TenantStatus } from '@prisma/client';

export async function PATCH(
  req: NextRequest,
  { params }: { params: { tenantId: string } }
) {
  const { tenantId } = params;

  const isMaster = await isMasterAdmin();
  if (!isMaster) {
    return NextResponse.json({ error: 'Unauthorized: Master Admin access required' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { status } = body;

    if (!status || !['ACTIVE', 'SUSPENDED', 'CANCELLED'].includes(status)) {
      return NextResponse.json({ error: 'Valid status (ACTIVE, SUSPENDED, CANCELLED) is required' }, { status: 400 });
    }

    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: { status: status as TenantStatus },
    });

    return NextResponse.json({ success: true, tenant: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Failed to update tenant status' }, { status: 500 });
  }
}
