import { prisma } from '../db';
import { eventBus } from '../events/event-bus';
import { randomUUID } from 'crypto';
import { TaskStatus } from '@prisma/client';

export async function listTasks(tenantId: string, filters: { contactId?: string; opportunityId?: string; status?: TaskStatus } = {}) {
  const where: any = { tenantId };

  if (filters.contactId) where.contactId = filters.contactId;
  if (filters.opportunityId) where.opportunityId = filters.opportunityId;
  if (filters.status) where.status = filters.status;

  return prisma.task.findMany({
    where,
    include: {
      contact: { select: { id: true, firstName: true, lastName: true } },
      opportunity: { select: { id: true, title: true } },
      assignedUser: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
}

export async function createTask(tenantId: string, data: {
  title: string;
  description?: string;
  dueAt?: Date | string;
  contactId?: string;
  opportunityId?: string;
  assignedUserId?: string;
}) {
  // RELATIONAL SECURITY: Verify contact, opportunity, and user belong to tenant
  if (data.contactId) {
    const contact = await prisma.contact.findFirst({ where: { id: data.contactId, tenantId } });
    if (!contact) throw new Error('Contact not found or unauthorized for this tenant');
  }

  if (data.opportunityId) {
    const opp = await prisma.opportunity.findFirst({ where: { id: data.opportunityId, tenantId } });
    if (!opp) throw new Error('Opportunity not found or unauthorized for this tenant');
  }

  if (data.assignedUserId) {
    const tu = await prisma.tenantUser.findFirst({ where: { tenantId, userId: data.assignedUserId } });
    if (!tu) throw new Error('Assigned user does not belong to this tenant');
  }

  const task = await prisma.$transaction(async (tx) => {
    const newT = await tx.task.create({
      data: {
        tenantId,
        title: data.title,
        description: data.description || null,
        dueAt: data.dueAt ? new Date(data.dueAt) : null,
        contactId: data.contactId || null,
        opportunityId: data.opportunityId || null,
        assignedUserId: data.assignedUserId || null,
        status: TaskStatus.OPEN,
      },
    });

    await tx.activity.create({
      data: {
        tenantId,
        type: 'task_created',
        title: `Task Created: ${newT.title}`,
        contactId: newT.contactId,
        opportunityId: newT.opportunityId,
      },
    });

    return newT;
  });

  // POST-COMMIT EVENT EMISSION
  await eventBus.emit({
    eventId: randomUUID(),
    tenantId,
    eventType: 'task.created',
    timestamp: new Date().toISOString(),
    entityType: 'task',
    entityId: task.id,
    payload: task,
  });

  return task;
}

export async function updateTaskStatus(tenantId: string, taskId: string, status: TaskStatus) {
  const existing = await prisma.task.findFirst({ where: { id: taskId, tenantId } });
  if (!existing) throw new Error('Task not found or unauthorized');

  const updated = await prisma.$transaction(async (tx) => {
    const t = await tx.task.update({
      where: { id: taskId },
      data: {
        status,
        completedAt: status === TaskStatus.COMPLETED ? new Date() : null,
      },
    });

    await tx.activity.create({
      data: {
        tenantId,
        type: `task_${status.toLowerCase()}`,
        title: `Task ${status}: ${t.title}`,
        contactId: t.contactId,
        opportunityId: t.opportunityId,
      },
    });

    return t;
  });

  // POST-COMMIT EVENT EMISSION
  const eventType = status === TaskStatus.COMPLETED ? 'task.completed' : 'task.created';
  await eventBus.emit({
    eventId: randomUUID(),
    tenantId,
    eventType: eventType as any,
    timestamp: new Date().toISOString(),
    entityType: 'task',
    entityId: updated.id,
    payload: updated,
  });

  return updated;
}
