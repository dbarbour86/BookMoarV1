export interface MessagingPayload {
  to: string;
  from?: string;
  body: string;
  mediaUrls?: string[];
  metadata?: Record<string, any>;
}

export interface MessagingResult {
  success: boolean;
  messageId?: string;
  status: 'queued' | 'sent' | 'delivered' | 'failed';
  error?: string;
}

export interface MessagingProvider {
  name: string;
  sendSms(payload: MessagingPayload): Promise<MessagingResult>;
}

export interface EmailPayload {
  to: string;
  from?: string;
  subject: string;
  html: string;
  text?: string;
}

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export interface EmailProvider {
  name: string;
  sendEmail(payload: EmailPayload): Promise<EmailResult>;
}

export interface CalendarEventPayload {
  title: string;
  startAt: Date;
  endAt: Date;
  timezone: string;
  description?: string;
  attendees?: { email: string; name?: string }[];
}

export interface CalendarProvider {
  name: string;
  createEvent(payload: CalendarEventPayload): Promise<{ eventId: string; link?: string }>;
  cancelEvent(eventId: string): Promise<boolean>;
}

export interface ReviewRequestPayload {
  recipientPhoneOrEmail: string;
  customerName: string;
  reviewUrl: string;
}

export interface ReviewProvider {
  name: string;
  sendReviewInvitation(payload: ReviewRequestPayload): Promise<{ success: boolean }>;
}
