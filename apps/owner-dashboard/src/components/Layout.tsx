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
            <h1 className="text-2xl font-heading font-bold">Панель владельца - Картошкару</h1>
            <nav className="flex gap-6">
              <Link to="/" className="hover:text-primary transition-colors">
                Дашборд
              </Link>
              <Link to="/analytics" className="hover:text-primary transition-colors">
                Аналитика
              </Link>
            </nav>
          </div>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
