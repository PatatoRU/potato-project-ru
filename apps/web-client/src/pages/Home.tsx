export function Home() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-heading font-bold text-dark mb-4">
          Добро пожаловать в Картошкару!
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          Вкуснейшие картофельные блюда с доставкой
        </p>
        <a href="/menu" className="btn-primary inline-block">
          Посмотреть меню
        </a>
      </div>
    </div>
  );
}
