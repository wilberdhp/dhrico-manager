/* Crea las bases de datos PostgreSQL (dev + test) usando el cliente Prisma
   contra la BD por defecto "postgres" del clúster embebido. */
const { PrismaClient } = require('@prisma/client')

const ADMIN_URL = 'postgresql://postgres@127.0.0.1:5433/postgres'

async function main() {
  const admin = new PrismaClient({ datasources: { db: { url: ADMIN_URL } }, log: [] })
  for (const name of ['dhrico', 'dhrico_test']) {
    const exists = await admin.$queryRawUnsafe(`SELECT 1 FROM pg_database WHERE datname = '${name}'`)
    if (exists.length === 0) {
      await admin.$executeRawUnsafe(`CREATE DATABASE "${name}"`)
      console.log('creada:', name)
    } else {
      console.log('ya existe:', name)
    }
  }
  await admin.$disconnect()
}
main().catch((e) => { console.error(e.message); process.exit(1) })
