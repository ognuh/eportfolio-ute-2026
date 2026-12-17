#!/bin/sh
set -e

if [ -n "$DATABASE_URL" ]; then
  echo "[ePortfolio] Applying Prisma schema to PostgreSQL..."
  NODE_PATH=/app/node_modules_cli /app/node_modules_cli/.bin/prisma db push --skip-generate || true
  echo "[ePortfolio] Seeding initial demo records if empty..."
  NODE_PATH=/app/node_modules_cli /app/node_modules_cli/.bin/tsx prisma/seed.ts || true
fi

echo "[ePortfolio] Starting Next.js standalone server on port ${PORT:-3000}..."
exec node server.js
