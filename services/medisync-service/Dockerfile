FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat openssl

# Copy local workspace packages first
COPY packages/types ./packages/types

FROM base AS deps
COPY services/medisync-service/package.json ./
RUN npm install --legacy-peer-deps

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY services/medisync-service .
COPY --from=deps /app/node_modules/.bin/prisma ./node_modules/.bin/prisma
RUN node_modules/.bin/prisma generate
RUN npm run build

FROM base AS runner
ENV NODE_ENV=development
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/prisma ./prisma

EXPOSE 3001
CMD ["node", "dist/main"]
