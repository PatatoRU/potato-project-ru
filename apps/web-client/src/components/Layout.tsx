import { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { VKAuthButton } from './VKAuthButton';
import { PromotionPopup } from './PromotionPopup';
import { RewardsBar } from './RewardsBar';
import { useAuthStore } from '../store/authStore';
import { useRewardsStore } from '../store/rewardsStore';

interface LayoutProps {
  children: ReactNode;
}

// Пример акции (в реальности будет загружаться с backend)
const examplePromotion = {
  id: '1',
  title: 'Акция! Скидка 20% на все картофельные блюда',
  description: 'Только сегодня специальное предложение для наших клиентов. Закажите любимые блюда со скидкой!',
  discount: 20,
  image: '/images/promotion.jpg',
};

export function Layout({ children }: LayoutProps) {
  const { user } = useAuthStore();
  const { rewards } = useRewardsStore();
  const currentPoints = user?.bonusPoints || 0;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-white shadow-md sticky top-0 z-30">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <Link to="/" className="text-2xl font-heading font-bold text-primary">
              Картошкару
            </Link>
            <nav className="flex items-center gap-6">
              <Link to="/menu" className="hover:text-primary transition-colors">
                Меню
              </Link>
              <Link to="/cart" className="hover:text-primary transition-colors">
                Корзина
              </Link>
              <Link to="/profile" className="hover:text-primary transition-colors">
                Профиль
              </Link>
              <VKAuthButton />
            </nav>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>

      {/* Pop-up акций */}
      <PromotionPopup promotion={examplePromotion} />

      {/* Шкала подарков */}
      {user && <RewardsBar currentPoints={currentPoints} rewards={rewards} />}

      <footer className="bg-dark text-white py-8 mt-auto">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 Картошкару. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}