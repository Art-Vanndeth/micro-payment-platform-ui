export type PaymentRequest = {
  accountNumber: string;
  amount: number;
  currency: 'KHR' | 'USD';
  paymentMethod: 'DIGITAL_WALLET' | 'BANK_TRANSFER';
  recipientAccountNumber: string;
  description?: string;
  reference: string;
  cardToken: string;
  paymentGateway: string;
};

export type PaymentSuccessResponse = {
  paymentId: string;
  accountNumber: string;
  recipientAccountNumber: string;
  amount: number;
  currency: 'KHR' | 'USD';
  paymentMethod: string;
  status: 'COMPLETED' | 'FAILED';
  description?: string;
  reference: string;
  transactionReference: string;
  gatewayResponse?: string | null;
  createdAt: string;
  updatedAt: string;
  message: string;
};

export type PaymentErrorResponse = {
  responseCode: number;
  errorCode: string;
  responseMessage: string;
  data: null;
};