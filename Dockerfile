FROM node:24.24-alpine AS interfaz
WORKDIR /web
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

FROM node:24.24-alpine AS api-dependencias
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --no-audit --no-fund

# docker compose run --rm pruebas
FROM node:24.24-alpine AS pruebas
WORKDIR /app/frontend
COPY --from=interfaz /web/ ./
WORKDIR /app/contrato
COPY contrato/ ./
WORKDIR /app/backend
COPY --from=api-dependencias /app/node_modules ./node_modules
COPY backend/ ./
CMD ["sh", "-c", "npx vitest run && cd ../frontend && npx vitest run"]

FROM node:24.24-alpine AS final
ENV NODE_ENV=production
WORKDIR /app
COPY backend/package.json backend/package-lock.json ./
RUN npm ci --omit=dev --no-audit --no-fund && npm cache clean --force
COPY backend/migraciones ./migraciones
COPY backend/src ./src
COPY --from=interfaz /web/dist ./publico
USER node
EXPOSE 8080
CMD ["node", "src/servidor.ts"]
