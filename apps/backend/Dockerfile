FROM node:18-alpine AS base

# Установка pnpm
RUN npm install -g pnpm

WORKDIR /app

# Копируем package.json и pnpm-lock.yaml
COPY package.json pnpm-lock.yaml* ./
COPY apps/backend/package.json ./apps/backend/
COPY pnpm-workspace.yaml ./

# Устанавливаем зависимости
RUN pnpm install --frozen-lockfile

# Собираем backend
FROM base AS builder
COPY . .
RUN pnpm --filter backend build

# Production образ
FROM node:18-alpine AS production
RUN npm install -g pnpm
WORKDIR /app

COPY --from=base /app/node_modules ./node_modules
COPY --from=base /app/pnpm-workspace.yaml ./
COPY --from=base /app/package.json ./
COPY --from=builder /app/apps/backend/dist ./apps/backend/dist
COPY --from=base /app/apps/backend/package.json ./apps/backend/
COPY --from=base /app/apps/backend/node_modules ./apps/backend/node_modules
COPY --from=base /app/apps/backend/prisma ./apps/backend/prisma

WORKDIR /app/apps/backend

EXPOSE 3001

CMD ["node", "dist/main.js"]
