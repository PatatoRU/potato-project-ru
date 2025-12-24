import { ReactNode } from 'react';
import { Link } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-dark text-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-heading font-bold">Касса - Картошкару</h1>
            <nav className="flex gap-6 items-center">
              <Link to="/" className="hover:text-primary transition-colors">
                Касса
              </Link>
              <Link to="/orders" className="hover:text-primary transition-colors">
                Заказы
              </Link>
              <Link to="/menu" className="hover:text-primary transition-colors">
                Меню
              </Link>
              <button
                onClick={() => {
                  localStorage.removeItem('token');
                  localStorage.removeItem('user');
                  window.location.href = '/login';
                }}
                className="text-sm text-gray-500 hover:text-gray-700"
              >
                Выйти
              </button>
            </nav>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
