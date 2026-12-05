/* CLI del seed masivo: npm run db:seed-massive (requiere PostgreSQL embebido corriendo) */
import './_env'
import { PrismaClient } from '@prisma/client'
import { seedMassive } from '../src/lib/massive-seed'

async function main() {
  const db = new PrismaClient({ log: [] })
  const summary = await seedMassive(db, (m) => console.log('[seed-massive]', m))
  console.table(summary)
  await db.$disconnect()
}
main().catch((e) => { console.error(e); process.exit(1) })
