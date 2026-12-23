FROM node:22-bookworm-slim AS base

WORKDIR /app

RUN apt-get update \
    && apt-get install -y --no-install-recommends openssl \
    && rm -rf /var/lib/apt/lists/*

ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS deps

COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder

COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client
RUN DATABASE_URL="postgresql://harperfun:buildplaceholder@localhost:5432/harperfun" \
    npx prisma generate

# Build Next.js
RUN DATABASE_URL="postgresql://harperfun:buildplaceholder@localhost:5432/harperfun" \
    AUTH_SECRET="build-placeholder-secret" \
    npm run build

FROM base AS prisma-cli

WORKDIR /prisma-cli
RUN npm init -y \
    && npm install --no-save --no-audit --no-fund prisma@7.10.1 dotenv@18.0.10

FROM base AS runner

ENV NODE_ENV=production
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

RUN groupadd --system --gid 1001 nodejs \
    && useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/prisma.config.ts ./prisma.config.ts
COPY --from=prisma-cli /prisma-cli/node_modules ./prisma-cli/node_modules

ENV NODE_PATH=/app/prisma-cli/node_modules

USER nextjs

EXPOSE 3000

CMD ["sh", "-c", "./prisma-cli/node_modules/.bin/prisma migrate deploy && exec node server.js"]
