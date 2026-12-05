/* Smoke E2E del escenario de concurrencia REAL vía HTTP (dos "navegadores"
   vendiendo a la vez la última unidad) contra el servidor dev en :3000. */
const { PrismaClient } = require('@prisma/client')

const BASE = 'http://localhost:3000'
const db = new PrismaClient({ log: [], datasources: { db: { url: 'postgresql://postgres@127.0.0.1:5433/dhrico' } } })

async function main() {
  // 1. Login como admin (cookie JWT)
  const login = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email: 'admin@dhrico.com.br', password: 'Dhrico2026!' }),
  })
  const cookie = (login.headers.get('set-cookie') || '').split(';')[0]
  if (!login.ok || !cookie) throw new Error('login falló: ' + login.status)
  console.log('1. login OK (cookie JWT httpOnly)')

  // 2. Producto SIN allowNegative con stock exactamente 1 (escenario RN5 estricto)
  const prod = await db.product.findFirst({ where: { sku: 'DH-P00001' } })
  await db.product.update({ where: { id: prod.id }, data: { currentStock: 1, allowNegative: false } })
  console.log(`2. ${prod.sku} (${prod.name}) con stock = 1, allowNegative = false`)

  // 3. Dos ventas PARALELAS como dos navegadores distintos
  const counterBefore = (await db.settings.findUnique({ where: { id: 'singleton' } })).invoiceCounter
  const body = JSON.stringify({ items: [{ productId: prod.id, quantity: 1, unitPrice: prod.salePrice, discountPct: 0 }] })
  const [a, b] = await Promise.all([
    fetch(`${BASE}/api/sales`, { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body }),
    fetch(`${BASE}/api/sales`, { method: 'POST', headers: { 'content-type': 'application/json', cookie: cookie + '; navegador=2' }, body }),
  ])
  const [ja, jb] = await Promise.all([a.json(), b.json()])
  console.log(`3. venta navegador A: HTTP ${a.status} ${a.status === 201 ? `(factura ${ja.invoiceNumber})` : `(${ja.error})`}`)
  console.log(`   venta navegador B: HTTP ${b.status} ${b.status === 201 ? `(factura ${jb.invoiceNumber})` : `(${jb.error})`}`)

  // 4. Verificación en BD: el contador de facturas debe avanzar exactamente 1
  //    (A aceptada incrementa; B rechazada hace rollback de su incremento)
  const after = await db.product.findUnique({ where: { id: prod.id } })
  const counterAfter = (await db.settings.findUnique({ where: { id: 'singleton' } })).invoiceCounter
  const salesCount = counterAfter - counterBefore
  const ok = [a.status, b.status].sort().join() === '201,400' && after.currentStock === 0 && salesCount === 1
  console.log(`4. stock final: ${after.currentStock} (esperado 0) | ventas creadas: ${salesCount} (esperado 1)`)
  console.log(ok ? '✓ CONCURRENCIA HTTP CORRECTA: una venta aceptada, una rechazada, stock íntegro' : '✗ FALLO DE CONCURRENCIA')
  await db.$disconnect()
  process.exit(ok ? 0 : 1)
}
main().catch((e) => { console.error(e); process.exit(1) })
