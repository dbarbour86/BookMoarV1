export type NormalizedEventType =
  | 'contact.created'
  | 'lead.created'
  | 'form.submitted'
  | 'message.received'
  | 'call.missed'
  | 'appointment.created'
  | 'appointment.updated'
  | 'appointment.completed'
  | 'appointment.cancelled'
  | 'pipeline.stage_changed'
  | 'quote.sent'
  | 'rating.received'
  | 'payment.requested'
  | 'payment.pending'
  | 'payment.completed'
  | 'payment.failed'
  | 'payment.refunded';

export interface SourceAttributionMetadata {
  siteId?: string;
  source?: string; // website, website_quote_form, missed_call, referral, etc.
  formId?: string;
  landingPage?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  utmTerm?: string;
  ipAddress?: string;
  userAgent?: string;
  [key: string]: any;
}

export interface AppEvent<T = any> {
  eventId: string; // Unique deduplication key for idempotency
  tenantId: string;
  eventType: NormalizedEventType;
  timestamp: string; // ISO 8601 format
  entityType: 'contact' | 'opportunity' | 'appointment' | 'payment' | 'form_submission' | 'call' | 'message' | 'quote';
  entityId: string;
  payload: T;
  metadata?: SourceAttributionMetadata;
}
