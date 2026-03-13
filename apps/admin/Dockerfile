FROM node:20-alpine AS builder

WORKDIR /app

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"

RUN corepack enable

COPY pnpm-lock.yaml package.json pnpm-workspace.yaml ./
COPY apps/admin/package.json apps/admin/
COPY packages ./packages

RUN pnpm install --frozen-lockfile

COPY apps/admin ./apps/admin

RUN pnpm --filter admin build

FROM nginx:1.27-alpine AS runner

# hapus file default nginx
RUN rm -rf /usr/share/nginx/html/*

COPY --from=builder /app/apps/admin/dist/client /usr/share/nginx/html

EXPOSE 80
