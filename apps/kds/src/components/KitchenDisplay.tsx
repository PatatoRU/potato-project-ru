import { useState, useEffect } from 'react';
import { Socket } from 'socket.io-client';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface OrderItem {
  id: string;
  product: {
    id: string;
    name: string;
    category?: {
      name: string;
    };
  };
  quantity: number;
  comment?: string;
}

interface KitchenOrder {
  id: string;
  orderNumber: string;
  status: string;
  type: string;
  items: OrderItem[];
  createdAt: Date;
  priority: number;
}

interface KitchenDisplayProps {
  socket: Socket;
}

export function KitchenDisplay({ socket }: KitchenDisplayProps) {
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  useEffect(() => {
    // Получаем начальный список заказов
    fetch('/api/v1/kitchen/orders', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token') || ''}`,
      },
    })
      .then((res) => res.json())
      .then((data) => setOrders(data))
      .catch((err) => console.error('Error fetching orders:', err));

    // Подписка на обновления заказов
    socket.on('orders-updated', (data: KitchenOrder[]) => {
      setOrders(data);
    });

    socket.on('new-order', (order: KitchenOrder) => {
      setOrders((prev) => {
        const exists = prev.find((o) => o.id === order.id);
        if (exists) return prev;
        return [...prev, order].sort((a, b) => {
          if (a.priority !== b.priority) return a.priority - b.priority;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });
      });
    });

    return () => {
      socket.off('orders-updated');
      socket.off('new-order');
    };
  }, [socket]);

  const handleStatusChange = (orderId: string, newStatus: string) => {
    socket.emit('update-order-status', { orderId, status: newStatus });
  };

  const categories = Array.from(
    new Set(orders.flatMap((order) => order.items.map((item) => item.product.category?.name || 'Другое'))),
  );

  const filteredOrders = selectedCategory
    ? orders.filter((order) =>
        order.items.some((item) => item.product.category?.name === selectedCategory)
      )
    : orders;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'CONFIRMED':
        return 'bg-blue-500';
      case 'PREPARING':
        return 'bg-orange-500';
      case 'READY':
        return 'bg-green-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getPriorityColor = (priority: number) => {
    switch (priority) {
      case 1:
        return 'border-l-4 border-red-500';
      case 2:
        return 'border-l-4 border-yellow-500';
      case 3:
        return 'border-l-4 border-blue-500';
      default:
        return 'border-l-4 border-gray-500';
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-4xl font-bold text-dark mb-6">Кухонный дисплей</h1>

        {/* Фильтр по категориям */}
        <div className="mb-6 flex gap-2 flex-wrap">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-lg font-medium ${
              selectedCategory === null
                ? 'bg-primary text-white'
                : 'bg-white text-dark hover:bg-gray-100'
            }`}
          >
            Все
          </button>
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-4 py-2 rounded-lg font-medium ${
                selectedCategory === category
                  ? 'bg-primary text-white'
                  : 'bg-white text-dark hover:bg-gray-100'
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Список заказов */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className={`bg-white rounded-lg shadow-lg p-6 ${getPriorityColor(order.priority)}`}
            >
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-2xl font-bold text-dark">Заказ #{order.orderNumber}</h2>
                  <p className="text-sm text-gray-500">
                    {format(new Date(order.createdAt), 'HH:mm', { locale: ru })}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {order.type === 'TAKEAWAY' ? 'С собой' : order.type === 'PICKUP' ? 'Самовывоз' : 'Доставка'}
                  </p>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-white text-sm font-medium ${getStatusColor(order.status)}`}
                >
                  {order.status === 'CONFIRMED' ? 'Принят' : order.status === 'PREPARING' ? 'Готовится' : 'Готов'}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between items-start">
                    <div className="flex-1">
                      <div className="font-medium text-dark">
                        {item.quantity}x {item.product.name}
                      </div>
                      {item.comment && (
                        <div className="text-sm text-gray-600 italic">{item.comment}</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Кнопки изменения статуса */}
              <div className="flex gap-2">
                {order.status === 'CONFIRMED' && (
                  <button
                    onClick={() => handleStatusChange(order.id, 'PREPARING')}
                    className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg font-medium hover:bg-orange-600 transition-colors"
                  >
                    Начать готовить
                  </button>
                )}
                {order.status === 'PREPARING' && (
                  <button
                    onClick={() => handleStatusChange(order.id, 'READY')}
                    className="flex-1 px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors"
                  >
                    Готов
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {filteredOrders.length === 0 && (
          <div className="text-center py-12 text-gray-500 text-xl">
            Нет активных заказов
          </div>
        )}
      </div>
    </div>
  );
}
