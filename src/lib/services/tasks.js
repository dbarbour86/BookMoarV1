"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listTasks = listTasks;
exports.createTask = createTask;
exports.updateTaskStatus = updateTaskStatus;
const db_1 = require("../db");
const event_bus_1 = require("../events/event-bus");
const crypto_1 = require("crypto");
const client_1 = require("@prisma/client");
async function listTasks(tenantId, filters = {}) {
    const where = { tenantId };
    if (filters.contactId)
        where.contactId = filters.contactId;
    if (filters.opportunityId)
        where.opportunityId = filters.opportunityId;
    if (filters.status)
        where.status = filters.status;
    return db_1.prisma.task.findMany({
        where,
        include: {
            contact: { select: { id: true, firstName: true, lastName: true } },
            opportunity: { select: { id: true, title: true } },
            assignedUser: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
    });
}
async function createTask(tenantId, data) {
    // RELATIONAL SECURITY: Verify contact, opportunity, and user belong to tenant
    if (data.contactId) {
        const contact = await db_1.prisma.contact.findFirst({ where: { id: data.contactId, tenantId } });
        if (!contact)
            throw new Error('Contact not found or unauthorized for this tenant');
    }
    if (data.opportunityId) {
        const opp = await db_1.prisma.opportunity.findFirst({ where: { id: data.opportunityId, tenantId } });
        if (!opp)
            throw new Error('Opportunity not found or unauthorized for this tenant');
    }
    if (data.assignedUserId) {
        const tu = await db_1.prisma.tenantUser.findFirst({ where: { tenantId, userId: data.assignedUserId } });
        if (!tu)
            throw new Error('Assigned user does not belong to this tenant');
    }
    const task = await db_1.prisma.$transaction(async (tx) => {
        const newT = await tx.task.create({
            data: {
                tenantId,
                title: data.title,
                description: data.description || null,
                dueAt: data.dueAt ? new Date(data.dueAt) : null,
                contactId: data.contactId || null,
                opportunityId: data.opportunityId || null,
                assignedUserId: data.assignedUserId || null,
                status: client_1.TaskStatus.OPEN,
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
    await event_bus_1.eventBus.emit({
        eventId: (0, crypto_1.randomUUID)(),
        tenantId,
        eventType: 'task.created',
        timestamp: new Date().toISOString(),
        entityType: 'task',
        entityId: task.id,
        payload: task,
    });
    return task;
}
async function updateTaskStatus(tenantId, taskId, status) {
    const existing = await db_1.prisma.task.findFirst({ where: { id: taskId, tenantId } });
    if (!existing)
        throw new Error('Task not found or unauthorized');
    const updated = await db_1.prisma.$transaction(async (tx) => {
        const t = await tx.task.update({
            where: { id: taskId },
            data: {
                status,
                completedAt: status === client_1.TaskStatus.COMPLETED ? new Date() : null,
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
    const eventType = status === client_1.TaskStatus.COMPLETED ? 'task.completed' : 'task.created';
    await event_bus_1.eventBus.emit({
        eventId: (0, crypto_1.randomUUID)(),
        tenantId,
        eventType: eventType,
        timestamp: new Date().toISOString(),
        entityType: 'task',
        entityId: updated.id,
        payload: updated,
    });
    return updated;
}
