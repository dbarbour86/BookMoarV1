import { PrismaClient, GlobalRole, TenantRole, WorkflowStepType, AppointmentStatus, PaymentStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Book Moar CRM database...');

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

  // 5. Seed Features for Apex (Mobile Detailer)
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

  // Seed Features for Summit (Roofing Contractor)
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
  const apexPipeline = await prisma.pipeline.create({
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

  // Seed Contacts for Apex
  const contact1 = await prisma.contact.create({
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

  const contact2 = await prisma.contact.create({
    data: {
      tenantId: apexTenant.id,
      firstName: 'Michael',
      lastName: 'Ross',
      email: 'mross@example.com',
      phone: '+15550183746',
      source: 'missed_call',
      tags: ['Full Detail'],
    },
  });

  // Seed Opportunity with Decimal
  const opp1 = await prisma.opportunity.create({
    data: {
      tenantId: apexTenant.id,
      title: 'Full Ceramic Package - Tesla Model Y',
      value: 1250.00,
      currency: 'USD',
      status: 'OPEN',
      contactId: contact1.id,
      pipelineId: apexPipeline.id,
      stageId: apexPipeline.stages[1].id,
      source: 'website_quote_form',
    },
  });

  // Seed Appointment
  const appt1 = await prisma.appointment.create({
    data: {
      tenantId: apexTenant.id,
      contactId: contact1.id,
      opportunityId: opp1.id,
      title: 'Ceramic Detail & Polish',
      status: AppointmentStatus.CONFIRMED,
      startAt: new Date(Date.now() + 86400000 * 2), // 2 days from now
      endAt: new Date(Date.now() + 86400000 * 2 + 14400000), // +4 hours
      timezone: 'America/New_York',
      notes: 'Customer requested loaner vehicle info',
    },
  });

  // Seed Tenant Payment Methods
  await prisma.tenantPaymentMethod.createMany({
    data: [
      {
        tenantId: apexTenant.id,
        providerType: 'stripe',
        displayName: 'Credit / Debit Card (Stripe)',
        enabled: true,
        settings: { accountDisplayName: 'Apex Auto Detail LLC' },
      },
      {
        tenantId: apexTenant.id,
        providerType: 'cash',
        displayName: 'Cash / Check (Manual)',
        enabled: true,
        settings: { instructions: 'Pay technician upon completion' },
      },
    ],
  });

  // Seed Payment with Decimal
  await prisma.payment.create({
    data: {
      tenantId: apexTenant.id,
      contactId: contact1.id,
      opportunityId: opp1.id,
      appointmentId: appt1.id,
      amount: 250.00,
      currency: 'USD',
      status: PaymentStatus.PAID,
      paymentMethod: 'card',
      provider: 'stripe',
      providerReference: 'pi_test_3m0182391283',
      description: 'Deposit for Ceramic Coating',
      paidAt: new Date(),
    },
  });

  // 7. Seed Sample Workflow Architecture for Apex
  const sampleWorkflow = await prisma.workflow.create({
    data: {
      tenantId: apexTenant.id,
      name: 'Appointment Confirmation & Reminder Automation',
      description: 'Sends SMS confirmation immediately and a 24h SMS reminder prior to service',
      enabled: true,
      triggerType: 'appointment_created',
      version: 1,
      triggers: {
        create: [
          {
            tenantId: apexTenant.id,
            triggerType: 'appointment_created',
            config: { appointmentStatus: 'CONFIRMED' },
          },
        ],
      },
      steps: {
        create: [
          {
            tenantId: apexTenant.id,
            stepType: WorkflowStepType.ACTION,
            position: 1,
            config: {
              actionType: 'send_sms',
              message: 'Hi {{contact.firstName}}, your detailing appointment is confirmed for {{appointment.startAt}}!',
            },
          },
          {
            tenantId: apexTenant.id,
            stepType: WorkflowStepType.WAIT,
            position: 2,
            config: {
              duration: 86400,
              unit: 'seconds',
            },
          },
          {
            tenantId: apexTenant.id,
            stepType: WorkflowStepType.ACTION,
            position: 3,
            config: {
              actionType: 'send_sms',
              message: 'Reminder: See you tomorrow at {{appointment.startAt}} for your Apex Auto Detail appointment!',
            },
          },
        ],
      },
    },
  });

  console.log('Seeding completed successfully!');
  console.log(`Seeded Tenants: ${apexTenant.name}, ${summitTenant.name}`);
  console.log(`Master Admin: admin@bookmoar.com (password: adminpass123)`);
  console.log(`Apex Admin: derek@apexdetail.com (password: userpass123)`);
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
