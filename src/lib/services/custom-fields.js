"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCustomFieldDefinitions = getCustomFieldDefinitions;
exports.upsertCustomFieldDefinition = upsertCustomFieldDefinition;
exports.saveCustomFieldValue = saveCustomFieldValue;
const db_1 = require("../db");
async function getCustomFieldDefinitions(tenantId, entityType) {
    return db_1.prisma.customFieldDefinition.findMany({
        where: {
            tenantId,
            entityType: entityType ? entityType : undefined,
            enabled: true,
        },
        orderBy: { position: 'asc' },
    });
}
async function upsertCustomFieldDefinition(tenantId, data) {
    const cleanKey = data.key.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');
    if (data.id) {
        // Verify ownership
        const existing = await db_1.prisma.customFieldDefinition.findFirst({ where: { id: data.id, tenantId } });
        if (!existing)
            throw new Error('Custom field definition not found or unauthorized');
        return db_1.prisma.customFieldDefinition.update({
            where: { id: data.id },
            data: {
                label: data.label,
                fieldType: data.fieldType,
                required: data.required || false,
                options: (data.options || []),
                position: data.position ?? existing.position,
            },
        });
    }
    else {
        return db_1.prisma.customFieldDefinition.create({
            data: {
                tenantId,
                entityType: data.entityType,
                key: cleanKey,
                label: data.label,
                fieldType: data.fieldType,
                required: data.required || false,
                options: (data.options || []),
                position: data.position || 0,
            },
        });
    }
}
async function saveCustomFieldValue(tenantId, definitionId, entityType, entityId, value) {
    // 1. Verify Definition belongs to tenant and matches entityType
    const def = await db_1.prisma.customFieldDefinition.findFirst({
        where: { id: definitionId, tenantId, entityType },
    });
    if (!def)
        throw new Error('Custom field definition invalid or unauthorized');
    // 2. Verify Entity belongs to tenant
    if (entityType === 'CONTACT') {
        const contact = await db_1.prisma.contact.findFirst({ where: { id: entityId, tenantId } });
        if (!contact)
            throw new Error('Contact not found or unauthorized for this tenant');
    }
    else if (entityType === 'OPPORTUNITY') {
        const opp = await db_1.prisma.opportunity.findFirst({ where: { id: entityId, tenantId } });
        if (!opp)
            throw new Error('Opportunity not found or unauthorized for this tenant');
    }
    // 3. Upsert CustomFieldValue
    return db_1.prisma.customFieldValue.upsert({
        where: {
            definitionId_entityId: {
                definitionId,
                entityId,
            },
        },
        update: {
            value: value,
        },
        create: {
            tenantId,
            definitionId,
            entityType,
            entityId,
            contactId: entityType === 'CONTACT' ? entityId : null,
            opportunityId: entityType === 'OPPORTUNITY' ? entityId : null,
            value: value,
        },
    });
}
