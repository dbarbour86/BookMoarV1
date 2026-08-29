import { prisma } from '../db';

export async function logActivity(tenantId: string, data: {
  type: string;
  title: string;
  description?: string;
  contactId?: string;
  opportunityId?: string;
  userId?: string;
  metadata?: Record<string, any>;
}) {
  return prisma.activity.create({
    data: {
      tenantId,
      type: data.type,
      title: data.title,
      description: data.description || null,
      contactId: data.contactId || null,
      opportunityId: data.opportunityId || null,
      userId: data.userId || null,
      metadata: (data.metadata || {}) as any,
    },
  });
}

export async function listActivities(tenantId: string, filters: { contactId?: string; opportunityId?: string } = {}) {
  const where: any = { tenantId };

  if (filters.contactId) where.contactId = filters.contactId;
  if (filters.opportunityId) where.opportunityId = filters.opportunityId;

  return prisma.activity.findMany({
    where,
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
}
