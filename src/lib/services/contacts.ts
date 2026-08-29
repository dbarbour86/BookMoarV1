import { prisma } from '../db';
import { eventBus } from '../events/event-bus';
import { randomUUID } from 'crypto';

export interface ListContactsFilters {
  search?: string;
  source?: string;
  tag?: string;
  includeArchived?: boolean;
  page?: number;
  limit?: number;
}

export function normalizeEmail(email?: string | null): string | null {
  if (!email) return null;
  return email.trim().toLowerCase();
}

export function normalizePhone(phone?: string | null): string | null {
  if (!phone) return null;
  // Remove non-digit characters except leading +
  const cleaned = phone.trim().replace(/[^\d+]/g, '');
  return cleaned || null;
}

export async function listContacts(tenantId: string, filters: ListContactsFilters = {}) {
  const { search, source, tag, includeArchived = false, page = 1, limit = 50 } = filters;
  const skip = (page - 1) * limit;

  const where: any = {
    tenantId,
    archivedAt: includeArchived ? undefined : null,
  };

  if (source) {
    where.source = source;
  }

  if (search) {
    const term = search.trim();
    where.OR = [
      { firstName: { contains: term, mode: 'insensitive' } },
      { lastName: { contains: term, mode: 'insensitive' } },
      { email: { contains: term, mode: 'insensitive' } },
      { phone: { contains: term, mode: 'insensitive' } },
    ];
  }

  const [total, contacts] = await Promise.all([
    prisma.contact.count({ where }),
    prisma.contact.findMany({
      where,
      skip,
      take: limit,
      include: {
        opportunities: {
          select: { id: true, title: true, value: true, status: true },
        },
        _count: {
          select: { tasks: true, appointments: true, payments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
  ]);

  return {
    contacts,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getContactById(tenantId: string, contactId: string) {
  const contact = await prisma.contact.findFirst({
    where: { id: contactId, tenantId },
    include: {
      opportunities: {
        include: { stage: true, pipeline: true },
        orderBy: { createdAt: 'desc' },
      },
      appointments: {
        orderBy: { startAt: 'desc' },
      },
      payments: {
        orderBy: { createdAt: 'desc' },
      },
      tasks: {
        orderBy: { createdAt: 'desc' },
      },
      activities: {
        orderBy: { createdAt: 'desc' },
      },
      customValues: {
        include: { definition: true },
      },
    },
  });

  return contact;
}

export async function createOrUpdateContact(tenantId: string, data: {
  firstName: string;
  lastName?: string;
  email?: string;
  phone?: string;
  source?: string;
  tags?: string[];
}) {
  const email = normalizeEmail(data.email);
  const phone = normalizePhone(data.phone);

  // Check duplicate by email or phone within tenant
  let existingContact = null;
  if (email || phone) {
    existingContact = await prisma.contact.findFirst({
      where: {
        tenantId,
        archivedAt: null,
        OR: [
          email ? { email } : undefined,
          phone ? { phone } : undefined,
        ].filter(Boolean) as any,
      },
    });
  }

  let contact;
  let isNew = false;

  if (existingContact) {
    // Update existing contact
    contact = await prisma.contact.update({
      where: { id: existingContact.id },
      data: {
        firstName: data.firstName || existingContact.firstName,
        lastName: data.lastName ?? existingContact.lastName,
        email: email ?? existingContact.email,
        phone: phone ?? existingContact.phone,
        source: data.source ?? existingContact.source,
        tags: data.tags ? (data.tags as any) : existingContact.tags,
      },
    });
  } else {
    // Create new contact in database transaction
    isNew = true;
    contact = await prisma.$transaction(async (tx) => {
      const newC = await tx.contact.create({
        data: {
          tenantId,
          firstName: data.firstName,
          lastName: data.lastName || null,
          email,
          phone,
          source: data.source || 'manual',
          tags: (data.tags || []) as any,
        },
      });

      await tx.activity.create({
        data: {
          tenantId,
          type: 'contact_created',
          title: `Contact Created: ${newC.firstName} ${newC.lastName || ''}`.trim(),
          description: `Contact added via ${newC.source || 'manual'}`,
          contactId: newC.id,
        },
      });

      return newC;
    });
  }

  // POST-COMMIT EVENT EMISSION
  const eventType = isNew ? 'contact.created' : 'contact.updated';
  await eventBus.emit({
    eventId: randomUUID(),
    tenantId,
    eventType,
    timestamp: new Date().toISOString(),
    entityType: 'contact',
    entityId: contact.id,
    payload: contact,
    metadata: { source: contact.source || 'manual' },
  });

  return contact;
}

export async function archiveContact(tenantId: string, contactId: string) {
  // Validate ownership
  const existing = await prisma.contact.findFirst({ where: { id: contactId, tenantId } });
  if (!existing) throw new Error('Contact not found or unauthorized');

  const archived = await prisma.$transaction(async (tx) => {
    const updated = await tx.contact.update({
      where: { id: contactId },
      data: { archivedAt: new Date() },
    });

    await tx.activity.create({
      data: {
        tenantId,
        type: 'contact_archived',
        title: `Contact Archived: ${updated.firstName} ${updated.lastName || ''}`.trim(),
        contactId,
      },
    });

    return updated;
  });

  // POST-COMMIT EVENT EMISSION
  await eventBus.emit({
    eventId: randomUUID(),
    tenantId,
    eventType: 'contact.updated',
    timestamp: new Date().toISOString(),
    entityType: 'contact',
    entityId: contactId,
    payload: { archived: true },
  });

  return archived;
}

export async function restoreContact(tenantId: string, contactId: string) {
  const existing = await prisma.contact.findFirst({ where: { id: contactId, tenantId } });
  if (!existing) throw new Error('Contact not found or unauthorized');

  const restored = await prisma.$transaction(async (tx) => {
    const updated = await tx.contact.update({
      where: { id: contactId },
      data: { archivedAt: null },
    });

    await tx.activity.create({
      data: {
        tenantId,
        type: 'contact_restored',
        title: `Contact Restored: ${updated.firstName} ${updated.lastName || ''}`.trim(),
        contactId,
      },
    });

    return updated;
  });

  // POST-COMMIT EVENT EMISSION
  await eventBus.emit({
    eventId: randomUUID(),
    tenantId,
    eventType: 'contact.updated',
    timestamp: new Date().toISOString(),
    entityType: 'contact',
    entityId: contactId,
    payload: { archived: false },
  });

  return restored;
}

export async function exportContactsCsv(tenantId: string): Promise<string> {
  const contacts = await prisma.contact.findMany({
    where: { tenantId, archivedAt: null },
    include: {
      customValues: {
        include: { definition: true },
      },
    },
    orderBy: { createdAt: 'desc' },
  });

  const headers = ['ID', 'First Name', 'Last Name', 'Email', 'Phone', 'Source', 'Tags', 'Created At'];
  const rows = contacts.map((c) => {
    const tagsStr = Array.isArray(c.tags) ? (c.tags as string[]).join(';') : '';
    return [
      c.id,
      `"${(c.firstName || '').replace(/"/g, '""')}"`,
      `"${(c.lastName || '').replace(/"/g, '""')}"`,
      `"${(c.email || '').replace(/"/g, '""')}"`,
      `"${(c.phone || '').replace(/"/g, '""')}"`,
      `"${(c.source || '').replace(/"/g, '""')}"`,
      `"${tagsStr.replace(/"/g, '""')}"`,
      c.createdAt.toISOString(),
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export async function importContactsFromCsv(tenantId: string, csvContent: string) {
  const lines = csvContent.split(/\r?\n/).filter((l) => l.trim().length > 0);
  if (lines.length <= 1) {
    return { imported: 0, skipped: 0, invalid: 0, duplicates: 0 };
  }

  let imported = 0;
  let skipped = 0;
  let invalid = 0;
  let duplicates = 0;

  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const parts = line.split(',').map((p) => p.replace(/^"|"$/g, '').trim());

    const firstName = parts[0] || parts[1]; // fallback check
    const lastName = parts[2] || '';
    const email = parts[3] || parts[2];
    const phone = parts[4] || parts[3];
    const source = parts[5] || 'csv_import';

    if (!firstName && !email && !phone) {
      invalid++;
      continue;
    }

    try {
      const result = await createOrUpdateContact(tenantId, {
        firstName: firstName || 'Imported Lead',
        lastName,
        email,
        phone,
        source,
      });
      imported++;
    } catch (err) {
      skipped++;
    }
  }

  return { imported, skipped, invalid, duplicates };
}
