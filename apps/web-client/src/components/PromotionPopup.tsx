import { useState, useEffect } from 'react';
import { X } from 'lucide-react';

interface PromotionPopupProps {
  promotion?: {
    id: string;
    title: string;
    description: string;
    image?: string;
    discount?: number;
    expiresAt?: Date;
  };
}

export function PromotionPopup({ promotion }: PromotionPopupProps) {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Проверяем, показывали ли уже popup сегодня
    const lastShown = localStorage.getItem('promotionPopupLastShown');
    const today = new Date().toDateString();
    
    if (lastShown !== today && promotion) {
      setIsVisible(true);
    }
  }, [promotion]);

  const handleClose = () => {
    setIsVisible(false);
    localStorage.setItem('promotionPopupLastShown', new Date().toDateString());
  };

  if (!isVisible || !promotion) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg max-w-md w-full relative shadow-2xl">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
        >
          <X size={24} />
        </button>
        
        {promotion.image && (
          <img
            src={promotion.image}
            alt={promotion.title}
            className="w-full h-48 object-cover rounded-t-lg"
          />
        )}
        
        <div className="p-6">
          {promotion.discount && (
            <div className="bg-primary text-white text-2xl font-bold px-4 py-2 rounded inline-block mb-4">
              -{promotion.discount}%
            </div>
          )}
          
          <h2 className="text-2xl font-heading font-bold text-dark mb-2">
            {promotion.title}
          </h2>
          
          <p className="text-gray-600 mb-4">{promotion.description}</p>
          
          <button
            onClick={handleClose}
            className="btn-primary w-full"
          >
            Перейти к меню
          </button>
        </div>
      </div>
    </div>
  );
}
