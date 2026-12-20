# ── SomBill API ──
FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

FROM deps AS build
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm i --no-save tsx drizzle-kit
COPY --from=build /app/dist ./dist
COPY drizzle ./drizzle
COPY seed ./seed
COPY src ./src
COPY tsconfig.json ./
EXPOSE 4000
HEALTHCHECK --interval=15s --timeout=3s CMD wget -qO- http://localhost:4000/health || exit 1
# apply migrations, then start
CMD ["sh", "-c", "npx tsx src/db/migrate.ts && node dist/src/server.js"]
