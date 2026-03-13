# === Base Image ===
FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
# Enable corepack untuk menggunakan versi pnpm yang sesuai dengan project
RUN corepack enable && corepack prepare pnpm@10.20.0 --activate
WORKDIR /app

# === Build Stage ===
FROM base AS builder

# Copy seluruh file project
COPY . .

# Install dependencies (termasuk workspace dependencies)
RUN pnpm install --frozen-lockfile

# Build aplikasi
WORKDIR /app/apps/platform
RUN pnpm run build

# === Run Stage ===
FROM base AS runner
WORKDIR /app

# Copy seluruh file dari builder (termasuk node_modules dan hasil build)
# Kita butuh ini karena 'vite preview' memerlukan vite yang ada di node_modules
COPY --from=builder /app .

WORKDIR /app/apps/platform

# Expose port 3000 (sesuai mapping di docker-compose)
EXPOSE 3000

# Jalankan preview dengan host flag
CMD ["pnpm", "run", "preview", "--", "--port", "3000", "--host"]
