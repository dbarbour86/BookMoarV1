import { PrismaClient, GlobalRole, TenantRole, WorkflowStepType, AppointmentStatus, PaymentStatus, CustomFieldEntityType, CustomFieldType, TaskStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Book Moar CRM database for Phase 2...');

  // Password hashes
  const adminPasswordHash = await bcrypt.hash('adminpass123', 10);
  const userPasswordHash = await bcrypt.hash('userpass123', 10);

  // 1. Create Users
  const masterAdminUser = await prisma.user.upsert({
    where: { email: 'admin@bookmoar.com' },
    update: {},
    create: {
      email: 'admin@bookmoar.com',
      name: 'Master Admin',
      passwordHash: adminPasswordHash,
      globalRole: GlobalRole.MASTER_ADMIN,
    },
  });

  const apexAdminUser = await prisma.user.upsert({
    where: { email: 'derek@apexdetail.com' },
    update: {},
    create: {
      email: 'derek@apexdetail.com',
      name: 'Derek (Apex Detail)',
      passwordHash: userPasswordHash,
      globalRole: GlobalRole.USER,
    },
  });

  const summitAdminUser = await prisma.user.upsert({
    where: { email: 'john@summitroofing.com' },
    update: {},
    create: {
      email: 'john@summitroofing.com',
      name: 'John Summit (Summit Roofing)',
      passwordHash: userPasswordHash,
      globalRole: GlobalRole.USER,
    },
  });

  // 2. Create Tenants
  const apexTenant = await prisma.tenant.upsert({
    where: { slug: 'apex-auto-detail' },
    update: {},
    create: {
      name: 'Apex Auto Detail',
      slug: 'apex-auto-detail',
    },
  });

  const summitTenant = await prisma.tenant.upsert({
    where: { slug: 'summit-roofing' },
    update: {},
    create: {
      name: 'Summit Roofing Contractors',
      slug: 'summit-roofing',
    },
  });

  // 3. Create Tenant Users
  await prisma.tenantUser.upsert({
    where: {
      tenantId_userId: {
        tenantId: apexTenant.id,
        userId: apexAdminUser.id,
      },
    },
    update: {},
    create: {
      tenantId: apexTenant.id,
      userId: apexAdminUser.id,
      role: TenantRole.ADMIN,
    },
  });

  await prisma.tenantUser.upsert({
    where: {
      tenantId_userId: {
        tenantId: summitTenant.id,
        userId: summitAdminUser.id,
      },
    },
    update: {},
    create: {
      tenantId: summitTenant.id,
      userId: summitAdminUser.id,
      role: TenantRole.ADMIN,
    },
  });

  // Master Admin access to Apex
  await prisma.tenantUser.upsert({
    where: {
      tenantId_userId: {
        tenantId: apexTenant.id,
        userId: masterAdminUser.id,
      },
    },
    update: {},
    create: {
      tenantId: apexTenant.id,
      userId: masterAdminUser.id,
      role: TenantRole.ADMIN,
    },
  });

  // 4. Create Tenant Sites (Public API Keys)
  await prisma.tenantSite.upsert({
    where: { publicKey: 'bm_pk_live_demo_site_apex_01' },
    update: {},
    create: {
      tenantId: apexTenant.id,
      name: 'Apex Auto Detail Official Website',
      domain: 'https://apexautodetail.example.com',
      publicKey: 'bm_pk_live_demo_site_apex_01',
      enabled: true,
      allowedOrigins: ['https://apexautodetail.example.com', 'http://localhost:3000'],
    },
  });

  await prisma.tenantSite.upsert({
    where: { publicKey: 'bm_pk_live_demo_site_summit_02' },
    update: {},
    create: {
      tenantId: summitTenant.id,
      name: 'Summit Roofing Website',
      domain: 'https://summitroofing.example.com',
      publicKey: 'bm_pk_live_demo_site_summit_02',
      enabled: true,
      allowedOrigins: ['https://summitroofing.example.com', 'http://localhost:3000'],
    },
  });

  // 5. Seed Features for Apex
  const apexFeatures = [
    { featureKey: 'online_booking', enabled: true },
    { featureKey: 'calendar', enabled: true },
    { featureKey: 'sms', enabled: true },
    { featureKey: 'email', enabled: true },
    { featureKey: 'missed_call_textback', enabled: true },
    { featureKey: 'review_requests', enabled: true },
    { featureKey: 'appointment_reminders', enabled: true },
    { featureKey: 'no_show_recovery', enabled: true },
    { featureKey: 'rebooking', enabled: true },
    { featureKey: 'forms', enabled: true },
    { featureKey: 'pipeline', enabled: true },
    { featureKey: 'payments', enabled: true },
  ];

  for (const feat of apexFeatures) {
    await prisma.tenantFeature.upsert({
      where: {
        tenantId_featureKey: {
          tenantId: apexTenant.id,
          featureKey: feat.featureKey,
        },
      },
      update: { enabled: feat.enabled },
      create: {
        tenantId: apexTenant.id,
        featureKey: feat.featureKey,
        enabled: feat.enabled,
      },
    });
  }

  // Seed Features for Summit
  const summitFeatures = [
    { featureKey: 'lead_followup', enabled: true },
    { featureKey: 'quotes', enabled: true },
    { featureKey: 'forms', enabled: true },
    { featureKey: 'pipeline', enabled: true },
    { featureKey: 'sms', enabled: true },
    { featureKey: 'email', enabled: true },
    { featureKey: 'payments', enabled: true },
  ];

  for (const feat of summitFeatures) {
    await prisma.tenantFeature.upsert({
      where: {
        tenantId_featureKey: {
          tenantId: summitTenant.id,
          featureKey: feat.featureKey,
        },
      },
      update: { enabled: feat.enabled },
      create: {
        tenantId: summitTenant.id,
        featureKey: feat.featureKey,
        enabled: feat.enabled,
      },
    });
  }

  // 6. Seed Pipelines & Stages for Apex
  let apexPipeline = await prisma.pipeline.findFirst({
    where: { tenantId: apexTenant.id, isDefault: true },
    include: { stages: true },
  });

  if (!apexPipeline) {
    apexPipeline = await prisma.pipeline.create({
      data: {
        tenantId: apexTenant.id,
        name: 'Detailing Bookings',
        isDefault: true,
        stages: {
          create: [
            { tenantId: apexTenant.id, name: 'New Lead', position: 1 },
            { tenantId: apexTenant.id, name: 'Booking Scheduled', position: 2 },
            { tenantId: apexTenant.id, name: 'Service In Progress', position: 3 },
            { tenantId: apexTenant.id, name: 'Completed & Paid', position: 4 },
          ],
        },
      },
      include: { stages: true },
    });
  }

  // Seed Contacts for Apex
  let contact1 = await prisma.contact.findFirst({ where: { tenantId: apexTenant.id, email: 'sarah.jenkins@example.com' } });
  if (!contact1) {
    contact1 = await prisma.contact.create({
      data: {
        tenantId: apexTenant.id,
        firstName: 'Sarah',
        lastName: 'Jenkins',
        email: 'sarah.jenkins@example.com',
        phone: '+15550192834',
        source: 'website_quote_form',
        tags: ['Ceramic Coating', 'VIP'],
      },
    });
  }

  // Seed Opportunity
  let opp1 = await prisma.opportunity.findFirst({ where: { tenantId: apexTenant.id, title: 'Full Ceramic Package - Tesla Model Y' } });
  if (!opp1) {
    opp1 = await prisma.opportunity.create({
      data: {
        tenantId: apexTenant.id,
        title: 'Full Ceramic Package - Tesla Model Y',
        value: 1250.00,
        currency: 'USD',
        status: 'OPEN',
        contactId: contact1.id,
        pipelineId: apexPipeline.id,
        stageId: apexPipeline.stages[0].id,
        source: 'website_quote_form',
      },
    });
  }

  // Seed Custom Field Definitions for Apex
  const customDef1 = await prisma.customFieldDefinition.upsert({
    where: {
      tenantId_entityType_key: {
        tenantId: apexTenant.id,
        entityType: CustomFieldEntityType.CONTACT,
        key: 'vehicle_make_model',
      },
    },
    update: {},
    create: {
      tenantId: apexTenant.id,
      entityType: CustomFieldEntityType.CONTACT,
      key: 'vehicle_make_model',
      label: 'Vehicle Make & Model',
      fieldType: CustomFieldType.TEXT,
      required: false,
    },
  });

  await prisma.customFieldValue.upsert({
    where: {
      definitionId_entityId: {
        definitionId: customDef1.id,
        entityId: contact1.id,
      },
    },
    update: {},
    create: {
      tenantId: apexTenant.id,
      definitionId: customDef1.id,
      entityType: CustomFieldEntityType.CONTACT,
      entityId: contact1.id,
      contactId: contact1.id,
      value: '2024 Tesla Model Y Long Range',
    },
  });

  // Seed Tasks for Apex
  const existingTask = await prisma.task.findFirst({ where: { tenantId: apexTenant.id, title: 'Confirm loaner vehicle availability for Sarah' } });
  if (!existingTask) {
    await prisma.task.create({
      data: {
        tenantId: apexTenant.id,
        contactId: contact1.id,
        opportunityId: opp1.id,
        assignedUserId: apexAdminUser.id,
        title: 'Confirm loaner vehicle availability for Sarah',
        description: 'Customer requested loaner info prior to Monday detail appointment',
        status: TaskStatus.OPEN,
        dueAt: new Date(Date.now() + 86400000),
      },
    });
  }

  console.log('Phase 2 Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('Error during Phase 2 seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
