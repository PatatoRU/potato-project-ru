/**
 * Утилиты для работы в офлайн режиме
 */

const CACHE_NAME = 'kartoshkaru-pos-v1';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 часа

export interface CachedData {
  timestamp: number;
  data: any;
}

/**
 * Сохранить данные в кэш
 */
export async function cacheData(key: string, data: any): Promise<void> {
  try {
    const cacheData: CachedData = {
      timestamp: Date.now(),
      data,
    };
    localStorage.setItem(`cache_${key}`, JSON.stringify(cacheData));
  } catch (error) {
    console.error('Error caching data:', error);
  }
}

/**
 * Получить данные из кэша
 */
export async function getCachedData(key: string): Promise<any | null> {
  try {
    const cached = localStorage.getItem(`cache_${key}`);
    if (!cached) return null;

    const cacheData: CachedData = JSON.parse(cached);
    const age = Date.now() - cacheData.timestamp;

    // Проверяем срок действия кэша
    if (age > CACHE_DURATION) {
      localStorage.removeItem(`cache_${key}`);
      return null;
    }

    return cacheData.data;
  } catch (error) {
    console.error('Error getting cached data:', error);
    return null;
  }
}

/**
 * Очистить кэш
 */
export async function clearCache(): Promise<void> {
  try {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith('cache_')) {
        localStorage.removeItem(key);
      }
    });
  } catch (error) {
    console.error('Error clearing cache:', error);
  }
}

/**
 * Сохранить заказ в очередь (для отправки когда появится интернет)
 */
export async function queueOrder(order: any): Promise<void> {
  try {
    const queue = await getQueuedOrders();
    queue.push({
      ...order,
      queuedAt: Date.now(),
    });
    localStorage.setItem('order_queue', JSON.stringify(queue));
  } catch (error) {
    console.error('Error queueing order:', error);
  }
}

/**
 * Получить очередь заказов
 */
export async function getQueuedOrders(): Promise<any[]> {
  try {
    const queue = localStorage.getItem('order_queue');
    return queue ? JSON.parse(queue) : [];
  } catch (error) {
    console.error('Error getting queued orders:', error);
    return [];
  }
}

/**
 * Удалить заказ из очереди
 */
export async function removeQueuedOrder(orderId: string): Promise<void> {
  try {
    const queue = await getQueuedOrders();
    const filtered = queue.filter((order) => order.id !== orderId);
    localStorage.setItem('order_queue', JSON.stringify(filtered));
  } catch (error) {
    console.error('Error removing queued order:', error);
  }
}

/**
 * Отправить очередь заказов (когда появится интернет)
 */
export async function syncQueuedOrders(): Promise<void> {
  if (!navigator.onLine) {
    return;
  }

  const queue = await getQueuedOrders();
  if (queue.length === 0) {
    return;
  }

  for (const order of queue) {
    try {
      const response = await fetch('/api/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify(order),
      });

      if (response.ok) {
        await removeQueuedOrder(order.id);
      }
    } catch (error) {
      console.error('Error syncing order:', error);
    }
  }
}
