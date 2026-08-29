"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeEmail = normalizeEmail;
exports.normalizePhone = normalizePhone;
exports.listContacts = listContacts;
exports.getContactById = getContactById;
exports.createOrUpdateContact = createOrUpdateContact;
exports.archiveContact = archiveContact;
exports.restoreContact = restoreContact;
exports.exportContactsCsv = exportContactsCsv;
exports.importContactsFromCsv = importContactsFromCsv;
const db_1 = require("../db");
const event_bus_1 = require("../events/event-bus");
const crypto_1 = require("crypto");
function normalizeEmail(email) {
    if (!email)
        return null;
    return email.trim().toLowerCase();
}
function normalizePhone(phone) {
    if (!phone)
        return null;
    // Remove non-digit characters except leading +
    const cleaned = phone.trim().replace(/[^\d+]/g, '');
    return cleaned || null;
}
async function listContacts(tenantId, filters = {}) {
    const { search, source, tag, includeArchived = false, page = 1, limit = 50 } = filters;
    const skip = (page - 1) * limit;
    const where = {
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
        db_1.prisma.contact.count({ where }),
        db_1.prisma.contact.findMany({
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
async function getContactById(tenantId, contactId) {
    const contact = await db_1.prisma.contact.findFirst({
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
async function createOrUpdateContact(tenantId, data) {
    const email = normalizeEmail(data.email);
    const phone = normalizePhone(data.phone);
    // Check duplicate by email or phone within tenant
    let existingContact = null;
    if (email || phone) {
        existingContact = await db_1.prisma.contact.findFirst({
            where: {
                tenantId,
                archivedAt: null,
                OR: [
                    email ? { email } : undefined,
                    phone ? { phone } : undefined,
                ].filter(Boolean),
            },
        });
    }
    let contact;
    let isNew = false;
    if (existingContact) {
        // Update existing contact
        contact = await db_1.prisma.contact.update({
            where: { id: existingContact.id },
            data: {
                firstName: data.firstName || existingContact.firstName,
                lastName: data.lastName ?? existingContact.lastName,
                email: email ?? existingContact.email,
                phone: phone ?? existingContact.phone,
                source: data.source ?? existingContact.source,
                tags: data.tags ? data.tags : existingContact.tags,
            },
        });
    }
    else {
        // Create new contact in database transaction
        isNew = true;
        contact = await db_1.prisma.$transaction(async (tx) => {
            const newC = await tx.contact.create({
                data: {
                    tenantId,
                    firstName: data.firstName,
                    lastName: data.lastName || null,
                    email,
                    phone,
                    source: data.source || 'manual',
                    tags: (data.tags || []),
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
    await event_bus_1.eventBus.emit({
        eventId: (0, crypto_1.randomUUID)(),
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
async function archiveContact(tenantId, contactId) {
    // Validate ownership
    const existing = await db_1.prisma.contact.findFirst({ where: { id: contactId, tenantId } });
    if (!existing)
        throw new Error('Contact not found or unauthorized');
    const archived = await db_1.prisma.$transaction(async (tx) => {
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
    await event_bus_1.eventBus.emit({
        eventId: (0, crypto_1.randomUUID)(),
        tenantId,
        eventType: 'contact.updated',
        timestamp: new Date().toISOString(),
        entityType: 'contact',
        entityId: contactId,
        payload: { archived: true },
    });
    return archived;
}
async function restoreContact(tenantId, contactId) {
    const existing = await db_1.prisma.contact.findFirst({ where: { id: contactId, tenantId } });
    if (!existing)
        throw new Error('Contact not found or unauthorized');
    const restored = await db_1.prisma.$transaction(async (tx) => {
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
    await event_bus_1.eventBus.emit({
        eventId: (0, crypto_1.randomUUID)(),
        tenantId,
        eventType: 'contact.updated',
        timestamp: new Date().toISOString(),
        entityType: 'contact',
        entityId: contactId,
        payload: { archived: false },
    });
    return restored;
}
async function exportContactsCsv(tenantId) {
    const contacts = await db_1.prisma.contact.findMany({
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
        const tagsStr = Array.isArray(c.tags) ? c.tags.join(';') : '';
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
async function importContactsFromCsv(tenantId, csvContent) {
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
        }
        catch (err) {
            skipped++;
        }
    }
    return { imported, skipped, invalid, duplicates };
}
