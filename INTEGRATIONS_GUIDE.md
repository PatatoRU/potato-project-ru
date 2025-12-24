# Руководство по интеграциям ВКонтакте и Telegram

## Обзор

Система поддерживает прием заказов через:
- ВКонтакте (VK) - через Callback API
- Telegram - через бота

Также реализованы уведомления:
- Звуковые уведомления для администраторов
- Уведомления в Telegram для администраторов

## Настройка переменных окружения

Добавьте в `.env` файл:

```env
# ВКонтакте
VK_ENABLED=true
VK_ACCESS_TOKEN=your_vk_access_token
VK_GROUP_ID=your_group_id
VK_CONFIRMATION_STRING=your_confirmation_string

# Telegram
TELEGRAM_ENABLED=true
TELEGRAM_BOT_TOKEN=your_bot_token
TELEGRAM_ADMIN_CHAT_IDS=chat_id1,chat_id2,chat_id3

# Уведомления
NOTIFICATIONS_SOUND_ENABLED=true
NOTIFICATIONS_TELEGRAM_ENABLED=true
```

## Настройка ВКонтакте

### 1. Создание приложения ВКонтакте

1. Перейдите на https://vk.com/apps?act=manage
2. Создайте новое приложение типа "Веб-сайт"
3. Получите `Service Token` из настроек приложения

### 2. Настройка Callback API

1. В настройках группы ВКонтакте перейдите в "Работа с API" → "Callback API"
2. Добавьте URL сервера: `https://yourdomain.com/api/v1/vk-integration/webhook`
3. Скопируйте строку подтверждения (`confirmation_string`)
4. Добавьте в `.env`: `VK_CONFIRMATION_STRING=your_confirmation_string`
5. Включите события: `message_new`

### 3. Получение токена

```typescript
// Используйте Service Token из настроек приложения
VK_ACCESS_TOKEN=your_service_token
VK_GROUP_ID=your_group_id
```

## Настройка Telegram бота

### 1. Создание бота

1. Найдите @BotFather в Telegram
2. Отправьте команду `/newbot`
3. Следуйте инструкциям для создания бота
4. Скопируйте токен бота

### 2. Настройка webhook (опционально)

Если используете webhook вместо long polling:

```bash
curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook" \
  -d "url=https://yourdomain.com/api/v1/telegram/webhook"
```

### 3. Получение Chat ID администраторов

1. Напишите боту любое сообщение
2. Откройте: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
3. Найдите `chat.id` в ответе
4. Добавьте в `.env`: `TELEGRAM_ADMIN_CHAT_IDS=123456789,987654321`

## API Endpoints

### ВКонтакте

- `POST /api/v1/vk-integration/webhook` - Webhook для Callback API
- `POST /api/v1/vk-integration/test` - Тестовый endpoint для отправки сообщения

### Telegram

- `POST /api/v1/telegram/webhook` - Webhook для получения обновлений

### Уведомления

- `POST /api/v1/notifications/test-sound` - Тест звукового уведомления

### Настройки интеграций

- `GET /api/v1/integration-settings` - Получить настройки
- `POST /api/v1/integration-settings` - Обновить настройки
- `GET /api/v1/integration-settings/status` - Проверить статус

## Команды Telegram бота

- `/start` - Главное меню
- `/menu` - Посмотреть меню
- `/order` - Оформить заказ
- `/status` - Статус последнего заказа
- `/help` - Справка

## Звуковые уведомления

Звуковые файлы должны находиться в `public/sounds/`:

- `new_order.mp3` - звук нового заказа
- `order_ready.mp3` - звук готового заказа
- `order_cancelled.mp3` - звук отмены заказа

Компонент `SoundNotification` подключается автоматически и слушает события через WebSocket.

## Структура модулей

### Backend

- `apps/backend/src/modules/vk-integration/` - Интеграция с ВКонтакте
- `apps/backend/src/modules/telegram/` - Telegram бот
- `apps/backend/src/modules/notifications/` - Система уведомлений
- `apps/backend/src/modules/integration-settings/` - Настройки интеграций

### Frontend

- `apps/web-client/src/components/SoundNotification.tsx` - Компонент звуковых уведомлений

## Добавление пользователя через VK/Telegram

При первом заказе через VK или Telegram автоматически создается пользователь:

```typescript
// VK
await usersService.create({
  vkId: '123456789',
  firstName: 'Иван',
  lastName: 'Иванов',
});

// Telegram
await usersService.create({
  telegramId: '123456789',
  firstName: 'Иван',
  lastName: 'Иванов',
});
```

## Тестирование

### Тест ВКонтакте

```bash
curl -X POST http://localhost:3001/api/v1/vk-integration/test \
  -H "Content-Type: application/json" \
  -d '{"userId": 123456789, "message": "Тест"}'
```

### Тест Telegram

Напишите боту в Telegram команду `/start`

### Тест звукового уведомления

```bash
curl -X POST http://localhost:3001/api/v1/notifications/test-sound \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"type": "new-order"}'
```

## Безопасность

1. **Токены**: Храните все токены в переменных окружения, никогда не коммитьте их
2. **Webhook**: Используйте HTTPS для webhook endpoints
3. **Валидация**: Все входящие данные должны быть валидированы
4. **Rate Limiting**: Установлены ограничения на количество запросов
