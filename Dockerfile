# syntax=docker/dockerfile:1

FROM node:22.23.4-alpine AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
RUN apk add --no-cache libc6-compat

FROM base AS deps
COPY package.json package-lock.json ./
RUN npm ci

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY . .
# Build without live DB — pages fall back to empty/default content.
ARG PAYLOAD_SECRET=dev-only-change-me-secret-min-32-chars!!
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ARG DATABASE_URI=postgresql://husband:husband@127.0.0.1:5432/husband
ENV PAYLOAD_SECRET=$PAYLOAD_SECRET
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV DATABASE_URI=$DATABASE_URI
ENV SKIP_ENV_VALIDATION=1
RUN npm run build

# One-shot content seed (idempotent)
FROM base AS seed
COPY --from=builder /app /app
ENV NODE_ENV=production
CMD ["sh", "-c", "npx payload migrate && npx tsx scripts/seed.ts"]

FROM base AS runner
ENV NODE_ENV=production
RUN addgroup -S nodejs && adduser -S nextjs -G nodejs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
RUN mkdir -p media && chown -R nextjs:nodejs media

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
