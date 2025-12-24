export function Orders() {
  return (
    <div>
      <h1 className="text-4xl font-heading font-bold text-dark mb-8">Заказы</h1>
      <div className="bg-white rounded-lg shadow p-6">
        <p className="text-gray-600">Система управления заказами для кассы</p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">Ожидают</h3>
            <p className="text-2xl font-bold text-primary">0</p>
          </div>
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">Готовятся</h3>
            <p className="text-2xl font-bold text-orange-500">0</p>
          </div>
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-2">Готовы</h3>
            <p className="text-2xl font-bold text-green-500">0</p>
          </div>
        </div>
      </div>
    </div>
  );
}
