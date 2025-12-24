import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Product {
  id: string;
  name: string;
  price: number;
  image?: string;
  category?: {
    id: string;
    name: string;
  };
  group?: {
    id: string;
    name: string;
  };
}

interface CartItem {
  product: Product;
  quantity: number;
  modifiers?: any;
  comment?: string;
}

interface ProductGroup {
  id: string;
  name: string;
  products: Product[];
}

export function CashierPOS() {
  const [selectedGroupId, setSelectedGroupId] = useState<string | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [quantityInput, setQuantityInput] = useState('1');

  // Загрузка групп и товаров
  const { data: groups = [] } = useQuery({
    queryKey: ['product-groups'],
    queryFn: async () => {
      const response = await fetch('/api/v1/menu/groups', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    },
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products', selectedGroupId],
    queryFn: async () => {
      const url = selectedGroupId
        ? `/api/v1/menu/products?groupId=${selectedGroupId}`
        : '/api/v1/menu/products';
      const response = await fetch(url, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`,
        },
      });
      return response.json();
    },
  });

  // Фильтрация видимых товаров по времени
  const visibleProducts = useMemo(() => {
    const now = new Date();
    return products.filter((product: Product) => {
      // TODO: Проверить видимость через API
      return true;
    });
  }, [products]);

  // Фильтрация товаров по выбранной группе
  const filteredProducts = useMemo(() => {
    if (!selectedGroupId) return visibleProducts;
    return visibleProducts.filter((product: Product) => product.group?.id === selectedGroupId);
  }, [visibleProducts, selectedGroupId]);

  // Добавление товара в корзину
  const handleAddToCart = (product: Product) => {
    const quantity = parseInt(quantityInput) || 1;
    const existingItem = cart.find((item) => item.product.id === product.id);

    if (existingItem) {
      setCart((prev) =>
        prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      );
    } else {
      setCart((prev) => [
        ...prev,
        {
          product,
          quantity,
          modifiers: null,
        },
      ]);
    }

    setQuantityInput('1');
    setSelectedProductId(null);
  };

  // Удаление товара из корзины
  const handleRemoveFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  // Изменение количества
  const handleQuantityChange = (index: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveFromCart(index);
      return;
    }
    setCart((prev) =>
      prev.map((item, i) => (i === index ? { ...item, quantity: newQuantity } : item))
    );
  };

  // Расчет итога
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const total = subtotal; // TODO: Добавить скидки, налоги

  // Горячие клавиши для ввода количества
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        setQuantityInput((prev) => (prev === '1' ? e.key : prev + e.key));
      } else if (e.key === 'Enter' && selectedProductId) {
        const product = filteredProducts.find((p: Product) => p.id === selectedProductId);
        if (product) {
          handleAddToCart(product);
        }
      }
    };

    window.addEventListener('keypress', handleKeyPress);
    return () => window.removeEventListener('keypress', handleKeyPress);
  }, [selectedProductId, filteredProducts, quantityInput]);

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Заголовок */}
      <header className="bg-dark text-white px-6 py-3 flex justify-between items-center">
        <h1 className="text-2xl font-heading font-bold">Касса</h1>
        <div className="text-sm">
          {format(new Date(), 'dd MMMM yyyy, HH:mm', { locale: ru })}
        </div>
      </header>

      {/* Основное содержимое - 3 колонки */}
      <div className="flex-1 flex overflow-hidden">
        {/* Колонка 1: Группы товаров */}
        <div className="w-64 bg-white border-r border-gray-200 overflow-y-auto">
          <div className="p-4">
            <h2 className="text-lg font-bold text-dark mb-4">Группы</h2>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedGroupId(null)}
                className={`w-full px-4 py-6 text-left rounded-lg font-medium text-lg transition-all ${
                  selectedGroupId === null
                    ? 'bg-primary text-white shadow-md'
                    : 'bg-gray-100 text-dark hover:bg-gray-200'
                }`}
                style={{ minHeight: '64px' }} // Минимальный размер для сенсорного интерфейса
              >
                Все товары
              </button>
              {groups.map((group: ProductGroup) => (
                <button
                  key={group.id}
                  onClick={() => setSelectedGroupId(group.id)}
                  className={`w-full px-4 py-6 text-left rounded-lg font-medium text-lg transition-all ${
                    selectedGroupId === group.id
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-gray-100 text-dark hover:bg-gray-200'
                  }`}
                  style={{ minHeight: '64px' }}
                >
                  {group.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Колонка 2: Товары в группе */}
        <div className="flex-1 bg-white overflow-y-auto p-4">
          <div className="grid grid-cols-3 gap-4">
            {filteredProducts.map((product: Product) => (
              <button
                key={product.id}
                onClick={() => {
                  setSelectedProductId(product.id);
                  handleAddToCart(product);
                }}
                onTouchStart={() => {
                  // Виброотклик (если поддерживается)
                  if (navigator.vibrate) {
                    navigator.vibrate(50);
                  }
                }}
                className={`p-6 bg-white border-2 rounded-lg hover:shadow-lg transition-all text-left ${
                  selectedProductId === product.id
                    ? 'border-primary bg-primary/10'
                    : 'border-gray-200 hover:border-primary'
                }`}
                style={{ minHeight: '120px', minWidth: '120px' }}
              >
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-24 object-cover rounded mb-2"
                  />
                )}
                <div className="font-medium text-dark text-lg mb-1">{product.name}</div>
                <div className="text-primary font-bold text-xl">₽{product.price}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Колонка 3: Текущий чек */}
        <div className="w-96 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-200">
            <h2 className="text-xl font-bold text-dark mb-4">Чек</h2>
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-gray-600">Количество:</span>
              <input
                type="number"
                value={quantityInput}
                onChange={(e) => setQuantityInput(e.target.value)}
                className="w-20 px-2 py-1 border border-gray-300 rounded text-center"
                min="1"
              />
            </div>
          </div>

          {/* Список товаров в чеке */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {cart.length === 0 ? (
              <div className="text-center text-gray-500 py-8">Чек пуст</div>
            ) : (
              cart.map((item, index) => (
                <div
                  key={index}
                  className="bg-gray-50 rounded-lg p-3 flex justify-between items-start"
                >
                  <div className="flex-1">
                    <div className="font-medium text-dark">{item.product.name}</div>
                    <div className="text-sm text-gray-600">₽{item.product.price} x {item.quantity}</div>
                    {item.comment && (
                      <div className="text-xs text-gray-500 italic mt-1">{item.comment}</div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 ml-4">
                    <button
                      onClick={() => handleQuantityChange(index, item.quantity - 1)}
                      className="w-8 h-8 bg-red-500 text-white rounded hover:bg-red-600 font-bold"
                    >
                      -
                    </button>
                    <span className="w-8 text-center font-medium">{item.quantity}</span>
                    <button
                      onClick={() => handleQuantityChange(index, item.quantity + 1)}
                      className="w-8 h-8 bg-green-500 text-white rounded hover:bg-green-600 font-bold"
                    >
                      +
                    </button>
                    <button
                      onClick={() => handleRemoveFromCart(index)}
                      className="w-8 h-8 bg-red-600 text-white rounded hover:bg-red-700"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Итоги */}
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-lg">
                <span className="text-gray-600">Итого:</span>
                <span className="font-bold text-2xl text-primary">₽{total.toFixed(2)}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button className="px-6 py-4 bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-600 transition-colors">
                Карта
              </button>
              <button className="px-6 py-4 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-colors">
                Нал
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
