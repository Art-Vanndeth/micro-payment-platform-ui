export type Account = {
  accountId?: string | null;
  accountNumber: string;
  status: 'ACTIVE' | 'FROZEN' | string;
  type: 'BUSINESS' | 'PERSONAL' | string;
  currency: 'KHR' | 'USD';
  updatedAt: string;
  message?: string;
};