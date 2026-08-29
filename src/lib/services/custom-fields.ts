import { prisma } from '../db';
import { CustomFieldEntityType, CustomFieldType } from '@prisma/client';

export async function getCustomFieldDefinitions(tenantId: string, entityType?: CustomFieldEntityType) {
  return prisma.customFieldDefinition.findMany({
    where: {
      tenantId,
      entityType: entityType ? entityType : undefined,
      enabled: true,
    },
    orderBy: { position: 'asc' },
  });
}

export async function upsertCustomFieldDefinition(tenantId: string, data: {
  id?: string;
  entityType: CustomFieldEntityType;
  key: string;
  label: string;
  fieldType: CustomFieldType;
  required?: boolean;
  options?: string[];
  position?: number;
}) {
  const cleanKey = data.key.trim().toLowerCase().replace(/[^a-z0-9_]/g, '_');

  if (data.id) {
    // Verify ownership
    const existing = await prisma.customFieldDefinition.findFirst({ where: { id: data.id, tenantId } });
    if (!existing) throw new Error('Custom field definition not found or unauthorized');

    return prisma.customFieldDefinition.update({
      where: { id: data.id },
      data: {
        label: data.label,
        fieldType: data.fieldType,
        required: data.required || false,
        options: (data.options || []) as any,
        position: data.position ?? existing.position,
      },
    });
  } else {
    return prisma.customFieldDefinition.create({
      data: {
        tenantId,
        entityType: data.entityType,
        key: cleanKey,
        label: data.label,
        fieldType: data.fieldType,
        required: data.required || false,
        options: (data.options || []) as any,
        position: data.position || 0,
      },
    });
  }
}

export async function saveCustomFieldValue(
  tenantId: string,
  definitionId: string,
  entityType: CustomFieldEntityType,
  entityId: string,
  value: any
) {
  // 1. Verify Definition belongs to tenant and matches entityType
  const def = await prisma.customFieldDefinition.findFirst({
    where: { id: definitionId, tenantId, entityType },
  });
  if (!def) throw new Error('Custom field definition invalid or unauthorized');

  // 2. Verify Entity belongs to tenant
  if (entityType === 'CONTACT') {
    const contact = await prisma.contact.findFirst({ where: { id: entityId, tenantId } });
    if (!contact) throw new Error('Contact not found or unauthorized for this tenant');
  } else if (entityType === 'OPPORTUNITY') {
    const opp = await prisma.opportunity.findFirst({ where: { id: entityId, tenantId } });
    if (!opp) throw new Error('Opportunity not found or unauthorized for this tenant');
  }

  // 3. Upsert CustomFieldValue
  return prisma.customFieldValue.upsert({
    where: {
      definitionId_entityId: {
        definitionId,
        entityId,
      },
    },
    update: {
      value: value as any,
    },
    create: {
      tenantId,
      definitionId,
      entityType,
      entityId,
      contactId: entityType === 'CONTACT' ? entityId : null,
      opportunityId: entityType === 'OPPORTUNITY' ? entityId : null,
      value: value as any,
    },
  });
}
