import { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface TechCard {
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
}

interface ProductTechCardProps {
  product: {
    id: string;
    name: string;
    description?: string;
    image?: string;
    price: number;
    techCard?: TechCard;
  };
}

export function ProductTechCard({ product }: ProductTechCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden">
      {product.image && (
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-48 object-cover"
        />
      )}
      
      <div className="p-4">
        <h3 className="text-xl font-heading font-bold text-dark mb-2">
          {product.name}
        </h3>
        
        {product.description && (
          <p className="text-gray-600 mb-4">{product.description}</p>
        )}
        
        <div className="flex items-center justify-between mb-4">
          <span className="text-2xl font-bold text-primary">
            ₽{product.price}
          </span>
          <button className="btn-primary">В корзину</button>
        </div>

        {product.techCard && (
          <div className="border-t border-gray-200 pt-4">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="w-full flex items-center justify-between text-left text-dark font-medium hover:text-primary transition-colors"
            >
              <span>Техническая карта</span>
              {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
            </button>

            {isExpanded && (
              <div className="mt-4 space-y-4 text-sm">
                {product.techCard.ingredients && product.techCard.ingredients.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-dark mb-2">Состав:</h4>
                    <ul className="list-disc list-inside text-gray-600 space-y-1">
                      {product.techCard.ingredients.map((ingredient, idx) => (
                        <li key={idx}>{ingredient}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {product.techCard.allergens && product.techCard.allergens.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-dark mb-2">Аллергены:</h4>
                    <p className="text-gray-600">{product.techCard.allergens.join(', ')}</p>
                  </div>
                )}

                {product.techCard.nutritionalInfo && (
                  <div>
                    <h4 className="font-semibold text-dark mb-2">Пищевая ценность (на 100г):</h4>
                    <div className="grid grid-cols-2 gap-2 text-gray-600">
                      {product.techCard.nutritionalInfo.calories !== undefined && (
                        <div>Калории: {product.techCard.nutritionalInfo.calories} ккал</div>
                      )}
                      {product.techCard.nutritionalInfo.proteins !== undefined && (
                        <div>Белки: {product.techCard.nutritionalInfo.proteins} г</div>
                      )}
                      {product.techCard.nutritionalInfo.fats !== undefined && (
                        <div>Жиры: {product.techCard.nutritionalInfo.fats} г</div>
                      )}
                      {product.techCard.nutritionalInfo.carbs !== undefined && (
                        <div>Углеводы: {product.techCard.nutritionalInfo.carbs} г</div>
                      )}
                    </div>
                  </div>
                )}

                {product.techCard.weight && (
                  <div>
                    <span className="font-semibold text-dark">Вес: </span>
                    <span className="text-gray-600">{product.techCard.weight} г</span>
                  </div>
                )}

                {product.techCard.cookingTime && (
                  <div>
                    <span className="font-semibold text-dark">Время приготовления: </span>
                    <span className="text-gray-600">{product.techCard.cookingTime} мин</span>
                  </div>
                )}

                {product.techCard.shelfLife && (
                  <div>
                    <span className="font-semibold text-dark">Срок хранения: </span>
                    <span className="text-gray-600">{product.techCard.shelfLife}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
