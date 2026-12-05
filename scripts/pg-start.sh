#!/usr/bin/env bash
# Arranca el clúster PostgreSQL embebido (espacio de usuario, sin root) de DHRICO SalesPro
# y asegura las bases de datos dhrico (app) y dhrico_test (suite).
set -e
cd /home/z/my-project
PGBIN="node_modules/@embedded-postgres/linux-x64/native/bin"
PGDATA="db/pgdata"
LIBDIR="$(cd "$(dirname "$PGBIN")/lib" && pwd)"
# Los binarios embebidos enlazan ICU 60 incluida en el paquete; asegurar que el
# cargador la encuentre aunque el sistema tenga otra versión de ICU instalada.
export LD_LIBRARY_PATH="$LIBDIR:${LD_LIBRARY_PATH:-}"
# El paquete trae libicu*.so.60.2 pero no los symlinks del SONAME (libicu*.so.60)
# que el binario busca; crearlos si faltan.
for f in libicudata libicui18n libicuuc; do
  [ -e "$LIBDIR/$f.so.60" ] || ln -s "$f.so.60.2" "$LIBDIR/$f.so.60"
done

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
