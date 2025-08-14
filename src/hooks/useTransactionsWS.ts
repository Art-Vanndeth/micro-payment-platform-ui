import useWebSocket from 'react-use-websocket';
import { Transaction } from '@/types/transaction';
import { getWebSocketUrl } from '@/lib/websocket';

export function useTransactionsWS(onMessage: (tx: Transaction) => void) {
  useWebSocket(getWebSocketUrl('/api/transactions/ws'), {
    onMessage: (event) => {
      const data: Transaction = JSON.parse(event.data);
      onMessage(data);
    },
    shouldReconnect: () => true,
  });
}