# ===== Base =====
FROM node:20-alpine AS base

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable && corepack prepare pnpm@10.20.0 --activate

WORKDIR /app


# ===== Dependencies =====
FROM base AS deps

RUN apk add --no-cache openssl

# copy workspace config
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# copy package.json tiap app
COPY apps/api/package.json ./apps/api/

RUN pnpm install --frozen-lockfile


# ===== Builder =====
FROM deps AS builder

COPY . .

WORKDIR /app/apps/api

RUN pnpm run db:generate
RUN pnpm run build


# ===== Runner =====
FROM node:20-alpine AS runner

RUN apk add --no-cache openssl

WORKDIR /app

COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/package.json ./package.json
COPY --from=builder /app/apps/api/prisma ./prisma

EXPOSE 8000

CMD ["node","dist/src/main.js"]