export type Transaction = {
  transactionId: string;
  paymentId: string;
  fromAccountNumber: string;
  toAccountNumber: string;
  amount: number;
  currency: 'KHR' | 'USD';
  transactionType: string;
  status: string;
  description: string;
  updatedAt: string | number[];
  createdBy: string;
  metadata: Record<string, unknown>;
};