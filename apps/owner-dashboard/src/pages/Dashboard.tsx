export function Dashboard() {
  return (
    <div>
      <h1 className="text-4xl font-heading font-bold text-dark mb-8">Дашборд</h1>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-600 mb-2">Выручка сегодня</h3>
          <p className="text-3xl font-bold text-primary">₽0</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-600 mb-2">Заказов сегодня</h3>
          <p className="text-3xl font-bold text-dark">0</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-600 mb-2">Средний чек</h3>
          <p className="text-3xl font-bold text-accent">₽0</p>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-gray-600 mb-2">Активных заказов</h3>
          <p className="text-3xl font-bold text-orange-500">0</p>
        </div>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-2xl font-heading font-bold mb-4">Обзор бизнеса</h2>
        <p className="text-gray-600">Расширенная аналитика и управление для владельцев</p>
      </div>
    </div>
  );
}
