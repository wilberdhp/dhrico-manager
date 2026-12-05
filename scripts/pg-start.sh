#!/usr/bin/env bash
# Arranca el clúster PostgreSQL embebido (espacio de usuario, sin root) de DHRICO SalesPro
# y asegura las bases de datos dhrico (app) y dhrico_test (suite).
set -e
cd /home/z/my-project
PGBIN="node_modules/@embedded-postgres/linux-x64/native/bin"
PGDATA="db/pgdata"

mkdir -p db
if [ ! -f "$PGDATA/PG_VERSION" ]; then
  echo "Inicializando clúster..."
  "$PGBIN/initdb" -D "$PGDATA" -U postgres -A trust -E UTF8
fi

if ! "$PGBIN/pg_ctl" -D "$PGDATA" status >/dev/null 2>&1; then
  echo "Iniciando PostgreSQL en 127.0.0.1:5433..."
  "$PGBIN/pg_ctl" -D "$PGDATA" -l db/pg.log -o "-p 5433 -c listen_addresses=127.0.0.1" start
  sleep 1
else
  echo "PostgreSQL ya está corriendo (127.0.0.1:5433)"
fi

# Crear BDs si no existen (solo con node + prisma disponible)
DATABASE_URL="postgresql://postgres@127.0.0.1:5433/postgres" node scripts/pg-create-dbs.js || true
echo "Listo. DATABASE_URL=postgresql://postgres@127.0.0.1:5433/dhrico"
