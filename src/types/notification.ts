export type Notification = {
  id: string;
  transactionId: string;
  message: string;
  status: string;
  isRead: boolean;
  timestamp: number;
  type: string;
  recipient: string;
};