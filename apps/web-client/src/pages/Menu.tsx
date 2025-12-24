import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { SearchBar } from '../components/SearchBar';
import { ProductTechCard } from '../components/ProductTechCard';

interface Product {
  id: string;
  name: string;
  description?: string;
  image?: string;
  price: number;
  category?: string;
  techCard?: {
    ingredients: string[];
    allergens?: string[];
    nutritionalInfo?: {
      calories?: number;
      proteins?: number;
      fats?: number;
      carbs?: number;
    };
    weight?: number;
    cookingTime?: number;
    shelfLife?: string;
  };
}

export function Menu() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Загрузка категорий и продуктов
  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const response = await fetch('/api/v1/menu/categories');
      return response.json();
    },
  });

  const { data: products = [] } = useQuery({
    queryKey: ['products', selectedCategory],
    queryFn: async () => {
      const url = selectedCategory
        ? `/api/v1/menu/products?categoryId=${selectedCategory}`
        : '/api/v1/menu/products';
      const response = await fetch(url);
      return response.json();
    },
  });

  // Фильтрация по поисковому запросу
  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) return products;

    const query = searchQuery.toLowerCase();
    return products.filter((product: Product) => {
      return (
        product.name.toLowerCase().includes(query) ||
        product.description?.toLowerCase().includes(query) ||
        product.techCard?.ingredients.some((ing) =>
          ing.toLowerCase().includes(query)
        )
      );
    });
  }, [products, searchQuery]);

  return (
    <div className="container mx-auto px-4 py-8 pb-24">
      <h1 className="text-4xl font-heading font-bold text-dark mb-8">Меню</h1>

      {/* Поиск */}
      <div className="mb-6">
        <SearchBar onSearch={setSearchQuery} />
      </div>

      {/* Категории */}
      {categories.length > 0 && (
        <div className="flex gap-2 overflow-x-auto mb-6 pb-2">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
              selectedCategory === null
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-dark hover:bg-gray-300'
            }`}
          >
            Все
          </button>
          {categories.map((category: any) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-colors ${
                selectedCategory === category.id
                  ? 'bg-primary text-white'
                  : 'bg-gray-200 text-dark hover:bg-gray-300'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>
      )}

      {/* Продукты */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map((product: Product) => (
            <ProductTechCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-gray-600 text-lg">
            {searchQuery ? 'Ничего не найдено' : 'Меню загружается...'}
          </p>
        </div>
      )}
    </div>
  );
}