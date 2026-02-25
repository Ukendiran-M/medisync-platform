FROM node:20-alpine AS base
WORKDIR /app
RUN apk add --no-cache libc6-compat

# Copy local workspace packages first
COPY packages/types ./packages/types

# Install deps
FROM base AS deps
COPY services/api-gateway/package.json ./
RUN npm install --legacy-peer-deps

# Build
FROM base AS builder
COPY --from=deps /app/node_modules ./node_modules
COPY services/api-gateway .
RUN npm run build

# Run
FROM base AS runner
ENV NODE_ENV=development
COPY --from=deps /app/node_modules ./node_modules
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["node", "dist/main"]
