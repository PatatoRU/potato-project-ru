import { ReactNode } from 'react';

interface LayoutProps {
  children: ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-dark text-white shadow-md">
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-2xl font-heading font-bold">Админ-панель Картошкару</h1>
        </div>
      </header>
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  );
}
