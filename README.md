# Картошкару - Экосистема сети фастфуда

Полноценная цифровая экосистема для сети фастфуда "Картошкару" с доставкой, включающая клиентский сайт, админ-панель, систему управления заказами и аналитику.

## 🏗️ Архитектура

Проект организован как monorepo с использованием pnpm workspaces:

```
.
├── apps/
│   ├── backend/          # NestJS API сервер
│   ├── web-client/       # React веб-приложение для клиентов
│   ├── admin-dashboard/  # React админ-панель для менеджеров
│   ├── owner-dashboard/  # React панель для владельцев
│   ├── pos-system/       # React POS система (касса)
│   ├── mobile-client/    # React Native приложение для клиентов
│   └── courier-app/      # React Native приложение для курьеров
├── packages/
│   └── shared-types/     # Общие TypeScript типы
└── docker-compose.yml    # Docker конфигурация
```

## 🚀 Быстрый старт

### Требования

- Node.js >= 18.0.0
- pnpm >= 8.0.0
- Docker и Docker Compose (для локальной разработки)

### Установка

1. Клонируйте репозиторий
2. Установите зависимости:

```bash
pnpm install
```

3. Настройте переменные окружения:

```bash
cp apps/backend/.env.example apps/backend/.env
```

Отредактируйте `apps/backend/.env` и установите необходимые значения.

4. Запустите Docker контейнеры (PostgreSQL и Redis):

```bash
pnpm docker:up
```

5. Примените миграции базы данных:

```bash
pnpm db:migrate
```

6. Запустите все веб-приложения в режиме разработки:

```bash
pnpm dev
```

Для мобильных приложений используйте:

```bash
# Клиентское приложение
cd apps/mobile-client && pnpm start

# Приложение курьера
cd apps/courier-app && pnpm start
```

Приложения будут доступны по адресам:
- **Backend API**: http://localhost:3001
- **API Документация (Swagger)**: http://localhost:3001/api/docs
- **Web Client**: http://localhost:3000
- **Admin Dashboard**: http://localhost:3002
- **Owner Dashboard**: http://localhost:3004
- **POS System**: http://localhost:3003

Мобильные приложения запускаются отдельно:
```bash
# Для клиентов
cd apps/mobile-client
pnpm start

# Для курьеров
cd apps/courier-app
pnpm start
```

## 📦 Основные модули

### Backend (NestJS)

- **Auth** - Аутентификация и авторизация (JWT)
- **Users** - Управление пользователями
- **Menu** - Каталог товаров и категорий
- **Orders** - Система заказов
- **Cart** - Корзина покупок
- **Couriers** - Управление доставкой для курьеров
- **Analytics** - Аналитика и статистика

### Веб-приложения (React + TypeScript + Vite)

- **Web Client** - Публичный сайт для клиентов
- **Admin Dashboard** - Панель управления для менеджеров
- **Owner Dashboard** - Расширенная панель для владельцев с аналитикой
- **POS System** - Система кассы для сотрудников ресторана

### Мобильные приложения (React Native + Expo)

- **Mobile Client** - Мобильное приложение для клиентов (iOS/Android)
- **Courier App** - Мобильное приложение для курьеров (iOS/Android)

## 🛠️ Разработка

### Структура команд

- `pnpm dev` - Запуск всех приложений в режиме разработки
- `pnpm build` - Сборка всех приложений
- `pnpm test` - Запуск тестов
- `pnpm lint` - Проверка кода линтером
- `pnpm format` - Форматирование кода
- `pnpm db:generate` - Генерация Prisma клиента
- `pnpm db:migrate` - Применение миграций
- `pnpm db:studio` - Открыть Prisma Studio

### База данных

Проект использует PostgreSQL с Prisma ORM. Схема базы данных находится в `apps/backend/prisma/schema.prisma`.

Для создания новой миграции:

```bash
cd apps/backend
pnpm db:migrate
```

Для просмотра данных:

```bash
pnpm db:studio
```

## 🔧 Технологический стек

### Backend
- NestJS
- TypeScript
- PostgreSQL + Prisma ORM
- Redis
- JWT для аутентификации
- Swagger для документации API

### Frontend
- React 18
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- Zustand (state management)
- TanStack Query (React Query)

## 📝 Правила разработки

- Используйте Conventional Commits для сообщений коммитов
- Следуйте правилам ESLint и Prettier
- Пишите unit-тесты для новых функций
- Используйте TypeScript строгой типизации
- Валидируйте все входные данные
- Документируйте API endpoints через Swagger

## 🐳 Docker

Для запуска инфраструктуры (PostgreSQL, Redis):

```bash
pnpm docker:up
```

Для остановки:

```bash
pnpm docker:down
```

Для просмотра логов:

```bash
pnpm docker:logs
```

## 🔐 Безопасность

- Все пароли хешируются с помощью bcrypt
- JWT токены для аутентификации
- Rate limiting на всех endpoints
- Валидация всех входных данных через class-validator
- Защита от SQL-инъекций через Prisma
- CORS настройки для фронтенда

## 📚 Документация API

После запуска backend, API документация доступна по адресу:
http://localhost:3001/api/docs

## 🤝 Вклад в проект

1. Создайте feature branch
2. Внесите изменения
3. Убедитесь, что все тесты проходят
4. Создайте Pull Request

## 📄 Лицензия

Проприетарная лицензия - все права защищены.