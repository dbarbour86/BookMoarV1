export interface PaymentIntentPayload {
  tenantId: string;
  amount: number; // In main currency unit, e.g. 150.00
  currency: string; // ISO currency code, e.g. 'USD'
  description?: string;
  contactId?: string;
  opportunityId?: string;
  appointmentId?: string;
  metadata?: Record<string, any>;
}

export interface PaymentIntentResult {
  success: boolean;
  paymentId?: string;
  providerReference?: string;
  status: 'PENDING' | 'AUTHORIZED' | 'PAID' | 'FAILED';
  clientSecret?: string; // For frontend checkout elements if applicable
  redirectUrl?: string;
  error?: string;
}

export interface RecordManualPaymentPayload {
  tenantId: string;
  amount: number;
  currency: string;
  paymentMethod: 'cash' | 'check' | 'external_payment_link';
  contactId?: string;
  opportunityId?: string;
  appointmentId?: string;
  description?: string;
  paidAt?: Date;
}

export interface PaymentProvider {
  name: string; // e.g. 'stripe', 'paypal', 'manual'
  createPaymentIntent(payload: PaymentIntentPayload): Promise<PaymentIntentResult>;
  recordManualPayment(payload: RecordManualPaymentPayload): Promise<PaymentIntentResult>;
}
