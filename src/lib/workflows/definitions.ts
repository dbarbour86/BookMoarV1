export interface TriggerDefinition {
  key: string;
  name: string;
  description: string;
  category: 'lead' | 'appointment' | 'communication' | 'pipeline' | 'quote' | 'payment' | 'system';
  configSchema?: Record<string, any>;
}

export interface ConditionDefinition {
  key: string;
  name: string;
  description: string;
  operators: string[];
  configSchema?: Record<string, any>;
}

export interface ActionDefinition {
  key: string;
  name: string;
  description: string;
  category: 'communication' | 'crm' | 'booking' | 'workflow' | 'marketing' | 'payment';
  configSchema?: Record<string, any>;
}

export const WORKFLOW_TRIGGERS: Record<string, TriggerDefinition> = {
  new_lead: {
    key: 'new_lead',
    name: 'New Lead Created',
    description: 'Triggers when a new lead/contact record is created in the CRM.',
    category: 'lead',
  },
  form_submitted: {
    key: 'form_submitted',
    name: 'Form Submitted',
    description: 'Triggers when a client submits a website form or landing page intake form.',
    category: 'lead',
  },
  inbound_sms: {
    key: 'inbound_sms',
    name: 'Inbound SMS Received',
    description: 'Triggers when an incoming text message is received from a contact.',
    category: 'communication',
  },
  missed_call: {
    key: 'missed_call',
    name: 'Missed Call',
    description: 'Triggers when an incoming phone call goes unanswered during or after hours.',
    category: 'communication',
  },
  appointment_created: {
    key: 'appointment_created',
    name: 'Appointment Scheduled',
    description: 'Triggers when a new appointment is booked or added to the calendar.',
    category: 'appointment',
  },
  appointment_status_changed: {
    key: 'appointment_status_changed',
    name: 'Appointment Status Changed',
    description: 'Triggers when an appointment is confirmed, completed, cancelled, or set to no-show.',
    category: 'appointment',
  },
  pipeline_stage_changed: {
    key: 'pipeline_stage_changed',
    name: 'Pipeline Stage Changed',
    description: 'Triggers when an opportunity is moved from one stage to another.',
    category: 'pipeline',
  },
  quote_sent: {
    key: 'quote_sent',
    name: 'Quote / Estimate Sent',
    description: 'Triggers when a quote or estimate is delivered to a prospect.',
    category: 'quote',
  },
  rating_received: {
    key: 'rating_received',
    name: 'Customer Rating / Review Received',
    description: 'Triggers when a customer submits a feedback rating or review.',
    category: 'system',
  },
  payment_completed: {
    key: 'payment_completed',
    name: 'Payment Completed',
    description: 'Triggers when a payment is successfully received or manually recorded.',
    category: 'payment',
  },
  payment_failed: {
    key: 'payment_failed',
    name: 'Payment Failed',
    description: 'Triggers when a payment attempt fails or is declined.',
    category: 'payment',
  },
  manual: {
    key: 'manual',
    name: 'Manual Trigger',
    description: 'Triggers manually by staff action on a contact or opportunity card.',
    category: 'system',
  },
  scheduled: {
    key: 'scheduled',
    name: 'Scheduled Time / Cron',
    description: 'Triggers on a recurring date, time of day, or relative delay.',
    category: 'system',
  },
};

export const WORKFLOW_CONDITIONS: Record<string, ConditionDefinition> = {
  feature_enabled: {
    key: 'feature_enabled',
    name: 'Feature Enabled Check',
    description: 'Check if a specific tenant feature key is currently enabled.',
    operators: ['equals', 'not_equals'],
  },
  pipeline_stage: {
    key: 'pipeline_stage',
    name: 'Current Pipeline Stage',
    description: 'Check the current stage of the associated opportunity.',
    operators: ['equals', 'in_list', 'not_equals'],
  },
  lead_source: {
    key: 'lead_source',
    name: 'Lead Source',
    description: 'Filter based on lead origin (website, form, referral, etc.).',
    operators: ['equals', 'contains', 'in_list'],
  },
  appointment_status: {
    key: 'appointment_status',
    name: 'Appointment Status',
    description: 'Check appointment status (BOOKED, COMPLETED, NO_SHOW, etc.).',
    operators: ['equals', 'not_equals'],
  },
  service_type: {
    key: 'service_type',
    name: 'Service / Product Type',
    description: 'Check the type of service requested in the booking or quote.',
    operators: ['equals', 'contains'],
  },
  rating: {
    key: 'rating',
    name: 'Customer Star Rating',
    description: 'Check numerical review rating score (1-5 stars).',
    operators: ['greater_than', 'less_than', 'equals'],
  },
  contact_tag: {
    key: 'contact_tag',
    name: 'Contact Has Tag',
    description: 'Check if contact possesses a specific tag or set of tags.',
    operators: ['contains', 'does_not_contain'],
  },
  business_hours: {
    key: 'business_hours',
    name: 'Is Within Business Hours',
    description: 'Check whether the current time falls inside open business operating hours.',
    operators: ['is_true', 'is_false'],
  },
  customer_replied: {
    key: 'customer_replied',
    name: 'Customer Has Replied',
    description: 'Check if customer responded to recent SMS or email campaign.',
    operators: ['is_true', 'is_false'],
  },
  elapsed_time: {
    key: 'elapsed_time',
    name: 'Elapsed Time Since Event',
    description: 'Check time passed since lead creation, appointment, or last contact.',
    operators: ['greater_than', 'less_than'],
  },
  payment_status: {
    key: 'payment_status',
    name: 'Payment Status',
    description: 'Check payment status (PENDING, PAID, PARTIALLY_PAID, FAILED).',
    operators: ['equals', 'not_equals'],
  },
  payment_method: {
    key: 'payment_method',
    name: 'Payment Method Used',
    description: 'Filter by payment method (card, cash, check, paypal, etc.).',
    operators: ['equals', 'in_list'],
  },
  amount: {
    key: 'amount',
    name: 'Monetary Amount',
    description: 'Filter by monetary amount of payment or quote value.',
    operators: ['greater_than', 'less_than', 'equals'],
  },
};

export const WORKFLOW_ACTIONS: Record<string, ActionDefinition> = {
  send_sms: {
    key: 'send_sms',
    name: 'Send SMS Text Message',
    description: 'Send an automated 2-way SMS text message to the contact.',
    category: 'communication',
  },
  send_email: {
    key: 'send_email',
    name: 'Send Email',
    description: 'Deliver a custom HTML or plain text email message to the contact.',
    category: 'communication',
  },
  wait: {
    key: 'wait',
    name: 'Wait / Delay',
    description: 'Pause workflow execution for a specified duration or until a date/time.',
    category: 'workflow',
  },
  create_contact: {
    key: 'create_contact',
    name: 'Create Contact Record',
    description: 'Insert a new contact into the CRM database.',
    category: 'crm',
  },
  update_contact: {
    key: 'update_contact',
    name: 'Update Contact Record',
    description: 'Modify contact fields, custom properties, or metadata.',
    category: 'crm',
  },
  create_opportunity: {
    key: 'create_opportunity',
    name: 'Create Opportunity Card',
    description: 'Generate a new opportunity card on a designated pipeline stage.',
    category: 'crm',
  },
  move_pipeline_stage: {
    key: 'move_pipeline_stage',
    name: 'Move Pipeline Stage',
    description: 'Relocate an opportunity to a different pipeline stage.',
    category: 'crm',
  },
  create_appointment: {
    key: 'create_appointment',
    name: 'Create Appointment',
    description: 'Add a new appointment entry to the tenant calendar.',
    category: 'booking',
  },
  update_appointment: {
    key: 'update_appointment',
    name: 'Update Appointment Status',
    description: 'Update start/end times or status of an existing appointment.',
    category: 'booking',
  },
  add_tag: {
    key: 'add_tag',
    name: 'Add Contact Tag',
    description: 'Attach a tag to the contact profile for segmentation.',
    category: 'crm',
  },
  remove_tag: {
    key: 'remove_tag',
    name: 'Remove Contact Tag',
    description: 'Detach a tag from the contact profile.',
    category: 'crm',
  },
  create_task: {
    key: 'create_task',
    name: 'Create Staff Task',
    description: 'Assign a reminder task to a tenant team member.',
    category: 'crm',
  },
  notify_staff: {
    key: 'notify_staff',
    name: 'Notify Staff Team',
    description: 'Send internal push notification, SMS, or email to staff.',
    category: 'communication',
  },
  send_review_request: {
    key: 'send_review_request',
    name: 'Send Review Request',
    description: 'Dispatch a review link invitation via SMS or Email.',
    category: 'marketing',
  },
  send_booking_link: {
    key: 'send_booking_link',
    name: 'Send Self-Booking Link',
    description: 'Send client-facing online booking URL via SMS or Email.',
    category: 'booking',
  },
  send_payment_request: {
    key: 'send_payment_request',
    name: 'Send Payment Request',
    description: 'Send an invoice or online payment collection link to the customer.',
    category: 'payment',
  },
  record_payment: {
    key: 'record_payment',
    name: 'Record Manual Payment',
    description: 'Log an offline cash, check, or external payment against an opportunity.',
    category: 'payment',
  },
  stop_workflow: {
    key: 'stop_workflow',
    name: 'Stop / Exit Workflow',
    description: 'Terminate further execution of this workflow immediately.',
    category: 'workflow',
  },
};
