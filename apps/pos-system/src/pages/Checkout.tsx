import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { SearchBar } from '../components/SearchBar';
import { BarcodeScanner } from '../components/BarcodeScanner';
import { CustomerSelector } from '../components/CustomerSelector';
import { PromotionSelector } from '../components/PromotionSelector';

interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  markingCode?: string;
}

export function Checkout() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerPhone, setCustomerPhone] = useState('');
  const [bonusPointsToUse, setBonusPointsToUse] = useState(0);
  const [promotionCode, setPromotionCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CARD' | 'CASH'>('CARD');

  // Поиск клиента по телефону
  const { data: customer } = useQuery({
    queryKey: ['customer', customerPhone],
    queryFn: async () => {
      if (!customerPhone) return null;
      const response = await fetch('/api/v1/customers/find-or-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: customerPhone }),
      });
      return response.json();
    },
    enabled: !!customerPhone,
  });

  // Применение промокода
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  
  const { data: promotionDiscount } = useQuery({
    queryKey: ['promotion', promotionCode, subtotal],
    queryFn: async () => {
      if (!promotionCode) return { discount: 0 };
      const response = await fetch('/api/v1/promotions/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderTotal: subtotal, promotionCode }),
      });
      return response.json();
    },
    enabled: !!promotionCode,
  });

  // Применение баллов
  const { data: bonusDiscount } = useQuery({
    queryKey: ['bonus', customer?.id, bonusPointsToUse, subtotal],
    queryFn: async () => {
      if (!customer?.id || !bonusPointsToUse) return { discount: 0, pointsUsed: 0 };
      const response = await fetch('/api/v1/promotions/bonus/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: customer.id,
          pointsToUse: bonusPointsToUse,
          orderTotal: subtotal,
        }),
      });
      return response.json();
    },
    enabled: !!customer?.id && bonusPointsToUse > 0,
  });

  const totalDiscount = (promotionDiscount?.discount || 0) + (bonusDiscount?.discount || 0);
  const total = subtotal - totalDiscount;

  // Создание заказа
  const createOrderMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch('/api/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          type: 'TAKEAWAY',
          items: cart.map((item) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
          })),
          subtotal,
          discount: totalDiscount,
          total,
          paymentMethod,
          userId: customer?.id,
        }),
      });

      // Печать чека на фискальном регистраторе
      await fetch('/api/v1/fiscal/receipt', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
        body: JSON.stringify({
          items: cart.map((item) => ({
            name: item.name,
            quantity: item.quantity,
            price: item.price,
            tax: 'VAT20',
            paymentMethod,
            markingCode: item.markingCode,
          })),
          total,
          paymentMethod,
          customerPhone,
        }),
      });

      return response.json();
    },
    onSuccess: () => {
      setCart([]);
      setCustomerPhone('');
      setBonusPointsToUse(0);
      setPromotionCode('');
    },
  });

  const handleBarcodeScan = async (barcode: string) => {
    // Обработка отсканированного штрих-кода или QR-кода
    const response = await fetch(`/api/v1/barcode/process?barcode=${barcode}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`,
      },
    });
    const data = await response.json();
    
    if (data.productId) {
      // Добавляем товар в корзину
      setCart((prev) => {
        const existing = prev.find((item) => item.productId === data.productId);
        if (existing) {
          return prev.map((item) =>
            item.productId === data.productId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        }
        return [...prev, { ...data, quantity: 1 }];
      });
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-4xl font-heading font-bold text-dark mb-8">Касса</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Левая панель - Поиск и сканер */}
        <div className="lg:col-span-2 space-y-4">
          <BarcodeScanner onScan={handleBarcodeScan} />
          <SearchBar onSearch={(query) => console.log('Search:', query)} />
          
          {/* Корзина */}
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="text-xl font-bold mb-4">Корзина</h2>
            {cart.length === 0 ? (
              <p className="text-gray-500">Корзина пуста</p>
            ) : (
              <div className="space-y-2">
                {cart.map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                    <div>
                      <div className="font-medium">{item.name}</div>
                      <div className="text-sm text-gray-500">
                        ₽{item.price} x {item.quantity} = ₽{item.price * item.quantity}
                      </div>
                    </div>
                    <button
                      onClick={() =>
                        setCart((prev) => prev.filter((_, i) => i !== index))
                      }
                      className="text-red-500 hover:text-red-700"
                    >
                      Удалить
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Правая панель - Клиент и оплата */}
        <div className="space-y-4">
          <CustomerSelector
            phone={customerPhone}
            onPhoneChange={setCustomerPhone}
            customer={customer}
          />

          <PromotionSelector
            promotionCode={promotionCode}
            onPromotionCodeChange={setPromotionCode}
            bonusPointsToUse={bonusPointsToUse}
            onBonusPointsChange={setBonusPointsToUse}
            customerBonusPoints={customer?.bonusPoints || 0}
          />

          {/* Итоги */}
          <div className="bg-white rounded-lg shadow p-4">
            <h2 className="text-xl font-bold mb-4">Итого</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Сумма:</span>
                <span>₽{subtotal.toFixed(2)}</span>
              </div>
              {totalDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Скидка:</span>
                  <span>-₽{totalDiscount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-xl font-bold border-t pt-2">
                <span>К оплате:</span>
                <span>₽{total.toFixed(2)}</span>
              </div>
            </div>

            {/* Способ оплаты */}
            <div className="mt-4 space-y-2">
              <label className="block font-medium">Способ оплаты:</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setPaymentMethod('CARD')}
                  className={`flex-1 px-4 py-2 rounded ${
                    paymentMethod === 'CARD'
                      ? 'bg-primary text-white'
                      : 'bg-gray-200'
                  }`}
                >
                  Карта
                </button>
                <button
                  onClick={() => setPaymentMethod('CASH')}
                  className={`flex-1 px-4 py-2 rounded ${
                    paymentMethod === 'CASH'
                      ? 'bg-primary text-white'
                      : 'bg-gray-200'
                  }`}
                >
                  Наличные
                </button>
              </div>
            </div>

            <button
              onClick={() => createOrderMutation.mutate()}
              disabled={cart.length === 0 || createOrderMutation.isLoading}
              className="w-full mt-4 btn-primary disabled:opacity-50"
            >
              {createOrderMutation.isLoading ? 'Обработка...' : 'Оформить заказ'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
