import { useEffect } from 'react';
import { syncQueuedOrders } from '../utils/offlineCache';

/**
 * Хук для синхронизации данных при появлении интернета
 */
export function useOfflineSync() {
  useEffect(() => {
    // Проверяем статус сети
    const handleOnline = () => {
      console.log('Online - syncing queued orders');
      syncQueuedOrders();
    };

    window.addEventListener('online', handleOnline);

    // Синхронизируем при монтировании, если онлайн
    if (navigator.onLine) {
      syncQueuedOrders();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
    };
  }, []);
}
