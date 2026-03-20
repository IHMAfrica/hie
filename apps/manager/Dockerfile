# syntax=docker/dockerfile:1

# ============================================
# Base stage - shared dependencies
# ============================================
FROM node:20-alpine AS base
RUN apk add --no-cache libc6-compat
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable && corepack prepare pnpm@10.4.1 --activate

# ============================================
# Pruner stage - create minimal workspace
# ============================================
FROM base AS pruner
WORKDIR /app

# Install turbo globally for pruning
RUN pnpm add -g turbo

# Copy entire monorepo
COPY . .

# Prune the workspace to only include manager app and its dependencies
RUN turbo prune manager --docker

# ============================================
# Builder stage - install deps and build
# ============================================
FROM base AS builder
WORKDIR /app

# Copy pruned lockfile and package files
COPY --from=pruner /app/out/json/ .
COPY --from=pruner /app/out/pnpm-lock.yaml ./pnpm-lock.yaml

# Install dependencies
RUN pnpm install --frozen-lockfile

# Copy pruned source code
COPY --from=pruner /app/out/full/ .

# Build arguments for environment variables at build time
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_APP_URL

ENV NEXT_PUBLIC_API_URL=${NEXT_PUBLIC_API_URL}
ENV NEXT_PUBLIC_APP_URL=${NEXT_PUBLIC_APP_URL}

# Build the app
RUN pnpm turbo build --filter=manager

# ============================================
# Runner stage - production image
# ============================================
FROM node:20-alpine AS runner
WORKDIR /app

# Don't run production as root
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Set environment
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Copy public assets (if exists)
COPY --from=builder /app/apps/manager/public* ./public/

# Copy standalone output
COPY --from=builder --chown=nextjs:nodejs /app/apps/manager/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/manager/.next/static ./apps/manager/.next/static

USER nextjs

EXPOSE 3000

CMD ["node", "apps/manager/server.js"]