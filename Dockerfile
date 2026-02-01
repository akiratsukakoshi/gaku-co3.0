# Build Stage
FROM node:20-slim AS builder

WORKDIR /app

COPY package*.json ./
COPY tsconfig.json ./
COPY src ./src
COPY memory ./memory

RUN npm ci
RUN npm run build

# Production Stage
FROM node:20-slim

WORKDIR /app

COPY package*.json ./
RUN npm ci --only=production

COPY --from=builder /app/dist ./dist
COPY --from=builder /app/memory ./memory

# Create user for security
RUN groupadd -r nodejs && useradd -r -g nodejs -G audio,video nodejs
USER nodejs

CMD ["node", "dist/index.js"]
