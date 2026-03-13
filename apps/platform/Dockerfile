# ===== Build Stage =====
FROM node:20-alpine AS builder

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable && corepack prepare pnpm@10.20.0 --activate

WORKDIR /app

# copy workspace config
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/platform/package.json ./apps/platform/

# install dependencies
RUN pnpm install --frozen-lockfile

# copy source
COPY . .

WORKDIR /app/apps/platform

# build vite
RUN pnpm build


# ===== Production Stage =====
FROM nginx:alpine

# copy hasil build
COPY --from=builder /app/apps/platform/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]