# === Base Image ===
FROM node:20-alpine AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
# Enable corepack
RUN corepack enable && corepack prepare pnpm@10.20.0 --activate
WORKDIR /app

# === Build Stage ===
FROM base AS builder

# Install system dependencies needed for Prisma/OpenSSL
RUN apk add --no-cache openssl

WORKDIR /app

# Copy root config files
COPY package.json pnpm-workspace.yaml ./
COPY pnpm-lock.yaml* ./

# Copy source code
COPY . .

# Install dependencies
RUN pnpm install --frozen-lockfile

# Generate Prisma Client
WORKDIR /app/apps/api
RUN pnpm run db:generate

# Build the app
RUN pnpm run build

# === Run Stage ===
FROM base AS runner

# Install system dependencies needed for Prisma/OpenSSL
RUN apk add --no-cache openssl

WORKDIR /app

# Copy everything from builder (including node_modules and built files)
COPY --from=builder /app .

WORKDIR /app/apps/api

# Expose port 8000
EXPOSE 8000

# Start the application
CMD ["node", "dist/src/main.js"]
