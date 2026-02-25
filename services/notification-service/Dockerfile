FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

COPY packages/types ./packages/types

FROM base AS deps
COPY services/notification-service/package.json ./
RUN npm install --legacy-peer-deps

FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY services/notification-service .
RUN npm run build

FROM base AS runner
ENV NODE_ENV=development
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

EXPOSE 3004
CMD ["node", "dist/main"]
