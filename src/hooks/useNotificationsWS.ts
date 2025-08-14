import useWebSocket from 'react-use-websocket';
import { Notification } from '@/types/notification';
import { getWebSocketUrl } from '@/lib/websocket';

export function useNotificationsWS(onMessage: (noti: Notification) => void) {
  useWebSocket(getWebSocketUrl('/api/notifications/ws'), {
    onMessage: (event) => {
      const data: Notification = JSON.parse(event.data);
      onMessage(data);
    },
    shouldReconnect: () => true,
  });
}