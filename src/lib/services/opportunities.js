"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.listOpportunities = listOpportunities;
exports.getOpportunityById = getOpportunityById;
exports.createOpportunity = createOpportunity;
exports.moveOpportunityStage = moveOpportunityStage;
exports.updateOpportunityStatus = updateOpportunityStatus;
const db_1 = require("../db");
const event_bus_1 = require("../events/event-bus");
const crypto_1 = require("crypto");
const client_1 = require("@prisma/client");
async function listOpportunities(tenantId, filters = {}) {
    const { pipelineId, stageId, status, contactId } = filters;
    const where = { tenantId };
    if (pipelineId)
        where.pipelineId = pipelineId;
    if (stageId)
        where.stageId = stageId;
    if (status)
        where.status = status;
    if (contactId)
        where.contactId = contactId;
    const opportunities = await db_1.prisma.opportunity.findMany({
        where,
        include: {
            contact: {
                select: { id: true, firstName: true, lastName: true, email: true, phone: true },
            },
            stage: true,
            pipeline: true,
            _count: {
                select: { tasks: true, activities: true },
            },
        },
        orderBy: { createdAt: 'desc' },
    });
    return opportunities;
}
async function getOpportunityById(tenantId, opportunityId) {
    return db_1.prisma.opportunity.findFirst({
        where: { id: opportunityId, tenantId },
        include: {
            contact: true,
            stage: true,
            pipeline: {
                include: { stages: { orderBy: { position: 'asc' } } },
            },
            activities: { orderBy: { createdAt: 'desc' } },
            tasks: { orderBy: { createdAt: 'desc' } },
            appointments: { orderBy: { startAt: 'desc' } },
            payments: { orderBy: { createdAt: 'desc' } },
            customValues: { include: { definition: true } },
        },
    });
}
async function createOpportunity(tenantId, data) {
    // Validate pipeline and stage belong to this tenant
    const stage = await db_1.prisma.pipelineStage.findFirst({
        where: { id: data.stageId, tenantId, pipelineId: data.pipelineId },
    });
    if (!stage) {
        throw new Error('Invalid pipeline or stage for this tenant');
    }
    if (data.contactId) {
        const contact = await db_1.prisma.contact.findFirst({ where: { id: data.contactId, tenantId } });
        if (!contact)
            throw new Error('Invalid contact for this tenant');
    }
    const numValue = new client_1.Prisma.Decimal(data.value ? String(data.value) : '0.00');
    // TRANSACTION: Persist Opportunity & Activity
    const opportunity = await db_1.prisma.$transaction(async (tx) => {
        const newOpp = await tx.opportunity.create({
            data: {
                tenantId,
                title: data.title,
                value: numValue,
                currency: data.currency || 'USD',
                source: data.source || 'manual',
                contactId: data.contactId || null,
                pipelineId: data.pipelineId,
                stageId: data.stageId,
                status: 'OPEN',
            },
            include: {
                stage: true,
                contact: true,
            },
        });
        await tx.activity.create({
            data: {
                tenantId,
                type: 'opportunity_created',
                title: `Opportunity Created: ${newOpp.title}`,
                description: `Value: $${numValue.toString()} USD in stage "${newOpp.stage.name}"`,
                opportunityId: newOpp.id,
                contactId: newOpp.contactId,
            },
        });
        return newOpp;
    });
    // POST-COMMIT EVENT EMISSION
    await event_bus_1.eventBus.emit({
        eventId: (0, crypto_1.randomUUID)(),
        tenantId,
        eventType: 'opportunity.created',
        timestamp: new Date().toISOString(),
        entityType: 'opportunity',
        entityId: opportunity.id,
        payload: opportunity,
        metadata: { source: opportunity.source || 'manual' },
    });
    return opportunity;
}
async function moveOpportunityStage(tenantId, opportunityId, targetStageId) {
    // Validate opportunity belongs to tenant
    const existingOpp = await db_1.prisma.opportunity.findFirst({
        where: { id: opportunityId, tenantId },
        include: { stage: true },
    });
    if (!existingOpp)
        throw new Error('Opportunity not found or unauthorized');
    // Validate targetStageId belongs to tenant AND same pipeline
    const targetStage = await db_1.prisma.pipelineStage.findFirst({
        where: { id: targetStageId, tenantId, pipelineId: existingOpp.pipelineId },
    });
    if (!targetStage)
        throw new Error('Target stage does not belong to this tenant or pipeline');
    if (existingOpp.stageId === targetStageId)
        return existingOpp;
    const previousStageName = existingOpp.stage.name;
    // TRANSACTION: Update Stage & Log Activity
    const updatedOpp = await db_1.prisma.$transaction(async (tx) => {
        const opp = await tx.opportunity.update({
            where: { id: opportunityId },
            data: { stageId: targetStageId },
            include: { stage: true, contact: true },
        });
        await tx.activity.create({
            data: {
                tenantId,
                type: 'opportunity_stage_changed',
                title: `Stage Moved: ${opp.title}`,
                description: `Moved from "${previousStageName}" to "${targetStage.name}"`,
                opportunityId: opp.id,
                contactId: opp.contactId,
                metadata: {
                    previousStageId: existingOpp.stageId,
                    previousStageName,
                    newStageId: targetStageId,
                    newStageName: targetStage.name,
                },
            },
        });
        return opp;
    });
    // POST-COMMIT EVENT EMISSION
    await event_bus_1.eventBus.emit({
        eventId: (0, crypto_1.randomUUID)(),
        tenantId,
        eventType: 'opportunity.stage_changed',
        timestamp: new Date().toISOString(),
        entityType: 'opportunity',
        entityId: updatedOpp.id,
        payload: updatedOpp,
        metadata: {
            previousStageName,
            newStageName: targetStage.name,
        },
    });
    return updatedOpp;
}
async function updateOpportunityStatus(tenantId, opportunityId, status, lostReason) {
    const existingOpp = await db_1.prisma.opportunity.findFirst({ where: { id: opportunityId, tenantId } });
    if (!existingOpp)
        throw new Error('Opportunity not found or unauthorized');
    const finalLostReason = status === 'LOST' ? (lostReason || null) : null;
    // TRANSACTION: Update Status & Lost Reason + Log Activity
    const updatedOpp = await db_1.prisma.$transaction(async (tx) => {
        const opp = await tx.opportunity.update({
            where: { id: opportunityId },
            data: {
                status,
                lostReason: finalLostReason,
            },
            include: { stage: true, contact: true },
        });
        await tx.activity.create({
            data: {
                tenantId,
                type: `opportunity_${status.toLowerCase()}`,
                title: `Opportunity Marked ${status}: ${opp.title}`,
                description: status === 'LOST' && finalLostReason ? `Reason: ${finalLostReason}` : `Status updated to ${status}`,
                opportunityId: opp.id,
                contactId: opp.contactId,
                metadata: { status, lostReason: finalLostReason },
            },
        });
        return opp;
    });
    // POST-COMMIT EVENT EMISSION
    const eventType = status === 'WON' ? 'opportunity.won' : status === 'LOST' ? 'opportunity.lost' : 'opportunity.updated';
    await event_bus_1.eventBus.emit({
        eventId: (0, crypto_1.randomUUID)(),
        tenantId,
        eventType: eventType,
        timestamp: new Date().toISOString(),
        entityType: 'opportunity',
        entityId: updatedOpp.id,
        payload: updatedOpp,
        metadata: { status, lostReason: finalLostReason || undefined },
    });
    return updatedOpp;
}
