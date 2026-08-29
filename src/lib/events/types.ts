export type NormalizedEventType =
  | 'contact.created'
  | 'contact.updated'
  | 'lead.created'
  | 'form.submitted'
  | 'message.received'
  | 'call.missed'
  | 'appointment.created'
  | 'appointment.updated'
  | 'appointment.completed'
  | 'appointment.cancelled'
  | 'pipeline.stage_changed'
  | 'opportunity.created'
  | 'opportunity.updated'
  | 'opportunity.stage_changed'
  | 'opportunity.won'
  | 'opportunity.lost'
  | 'task.created'
  | 'task.completed'
  | 'quote.sent'
  | 'rating.received'
  | 'payment.requested'
  | 'payment.pending'
  | 'payment.completed'
  | 'payment.failed'
  | 'payment.refunded';

export interface SourceAttributionMetadata {
  siteId?: string;
  source?: string; // website, website_quote_form, missed_call, referral, custom, etc.
  formId?: string;
  landingPage?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  ipAddress?: string;
  userAgent?: string;
  lostReason?: string;
  [key: string]: any;
}

export interface AppEvent<T = any> {
  eventId: string; // Unique deduplication key for idempotency
  tenantId: string;
  eventType: NormalizedEventType;
  timestamp: string; // ISO 8601 format
  entityType: 'contact' | 'opportunity' | 'appointment' | 'payment' | 'form_submission' | 'call' | 'message' | 'quote' | 'task';
  entityId: string;
  payload: T;
  metadata?: SourceAttributionMetadata;
}
