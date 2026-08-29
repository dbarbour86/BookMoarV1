import { NextRequest, NextResponse } from 'next/server';
import { isMasterAdmin } from '@/lib/auth';
import { prisma } from '@/lib/db';

export async function GET(req: NextRequest) {
  const isMaster = await isMasterAdmin();
  if (!isMaster) {
    return NextResponse.json({ error: 'Unauthorized: Master Admin access required' }, { status: 403 });
  }

  const tenants = await prisma.tenant.findMany({
    include: {
      tenantSites: {
        select: { id: true, name: true, domain: true, enabled: true },
      },
      features: {
        where: { enabled: true },
        select: { featureKey: true },
      },
      _count: {
        select: { contacts: true, opportunities: true },
      },
      activities: {
        take: 1,
        orderBy: { createdAt: 'desc' },
        select: { createdAt: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const tenantMetrics = await Promise.all(
    tenants.map(async (t) => {
      // Calculate total open opportunity value
      const oppValueResult = await prisma.opportunity.aggregate({
        where: { tenantId: t.id, status: 'OPEN' },
        _sum: { value: true },
      });

      const totalValue = oppValueResult._sum.value ? Number(oppValueResult._sum.value) : 0;

      return {
        id: t.id,
        name: t.name,
        slug: t.slug,
        status: t.status,
        createdAt: t.createdAt,
        updatedAt: t.updatedAt,
        contactsCount: t._count.contacts,
        opportunitiesCount: t._count.opportunities,
        opportunitiesValue: totalValue,
        enabledFeaturesCount: t.features.length,
        sites: t.tenantSites,
        lastActivityAt: t.activities[0]?.createdAt || t.createdAt,
      };
    })
  );

  return NextResponse.json({ tenants: tenantMetrics });
}
