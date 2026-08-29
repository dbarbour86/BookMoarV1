export type FeatureKey =
  | 'online_booking'
  | 'calendar'
  | 'sms'
  | 'email'
  | 'missed_call_textback'
  | 'review_requests'
  | 'lead_followup'
  | 'quotes'
  | 'appointment_reminders'
  | 'no_show_recovery'
  | 'rebooking'
  | 'forms'
  | 'pipeline'
  | 'payments';

export interface FeatureDefinition {
  key: FeatureKey;
  name: string;
  description: string;
  category: 'booking' | 'communication' | 'marketing' | 'sales' | 'commerce' | 'core';
  defaultEnabled: boolean;
}

export const FEATURE_REGISTRY: Record<FeatureKey, FeatureDefinition> = {
  online_booking: {
    key: 'online_booking',
    name: 'Online Booking',
    description: 'Allow customers to self-schedule appointments from your website.',
    category: 'booking',
    defaultEnabled: false,
  },
  calendar: {
    key: 'calendar',
    name: 'Calendar & Scheduling',
    description: 'Manage staff schedules, appointments, and availability.',
    category: 'booking',
    defaultEnabled: true,
  },
  sms: {
    key: 'sms',
    name: 'SMS Messaging',
    description: 'Send and receive 2-way text messages with leads and customers.',
    category: 'communication',
    defaultEnabled: true,
  },
  email: {
    key: 'email',
    name: 'Email Communications',
    description: 'Send transaction emails, broadcast messages, and automated sequences.',
    category: 'communication',
    defaultEnabled: true,
  },
  missed_call_textback: {
    key: 'missed_call_textback',
    name: 'Missed-Call Text Back',
    description: 'Automatically reply via SMS when a customer call is missed.',
    category: 'communication',
    defaultEnabled: false,
  },
  review_requests: {
    key: 'review_requests',
    name: 'Review Automation',
    description: 'Automatically request reviews via SMS/Email after completed service.',
    category: 'marketing',
    defaultEnabled: false,
  },
  lead_followup: {
    key: 'lead_followup',
    name: 'Lead Follow-Up',
    description: 'Automated multi-step nurture campaigns for new incoming leads.',
    category: 'marketing',
    defaultEnabled: false,
  },
  quotes: {
    key: 'quotes',
    name: 'Estimates & Quotes',
    description: 'Generate, send, and track quotes for contractor jobs.',
    category: 'sales',
    defaultEnabled: false,
  },
  appointment_reminders: {
    key: 'appointment_reminders',
    name: 'Appointment Reminders',
    description: 'Send automated 24-hour and 1-hour appointment reminder texts.',
    category: 'booking',
    defaultEnabled: false,
  },
  no_show_recovery: {
    key: 'no_show_recovery',
    name: 'No-Show Recovery',
    description: 'Trigger re-engagement workflows when an appointment status is set to No-Show.',
    category: 'booking',
    defaultEnabled: false,
  },
  rebooking: {
    key: 'rebooking',
    name: 'Automated Rebooking',
    description: 'Prompt past clients to rebook recurring maintenance services.',
    category: 'marketing',
    defaultEnabled: false,
  },
  forms: {
    key: 'forms',
    name: 'Forms & Lead Capture',
    description: 'Create website contact forms, quote request forms, and intake forms.',
    category: 'core',
    defaultEnabled: true,
  },
  pipeline: {
    key: 'pipeline',
    name: 'Pipeline & Opportunity Management',
    description: 'Track leads through customizable Kanban pipeline stages.',
    category: 'sales',
    defaultEnabled: true,
  },
  payments: {
    key: 'payments',
    name: 'Payments & Invoicing',
    description: 'Collect payments via card, online links, or record cash/check manual payments.',
    category: 'commerce',
    defaultEnabled: false,
  },
};

export const ALL_FEATURES = Object.values(FEATURE_REGISTRY);
