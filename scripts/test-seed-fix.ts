/* Reproduce el estado que causaba P2003 (Category_parentId_fkey):
   1. BD limpia
   2. Categorías ya existentes con los MISMOS slugs del seed masivo (p.ej. de una
      corrida previa interrumpida o del seed demo)
   3. Una subcategoría con el slug de la versión ANTIGUA del seed (con tilde)
   4. seedMassive() debe completar sin violar FK, reutilizar las existentes
      (sin duplicados) y crear el árbol completo.
   Segunda llamada: idempotente (mismos conteos). */
import './_env'
import { PrismaClient } from '@prisma/client'
import { seedMassive } from '../src/lib/massive-seed'

const catSlug = (n: string) =>
  n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-')

const CATEGORY_NAMES = [
  'Smartphones', 'Notebooks', 'Televisores', 'Áudio', 'Periféricos', 'Eletrodomésticos',
  'Ferramentas', 'Construção', 'Cozinha', 'Cama e Mesa', 'Fitness', 'Games',
  'Câmeras', 'Tablets', 'Impressoras', 'Redes', 'Energia', 'Iluminação',
  'Jardinagem', 'Automotivo', 'Móveis', 'Decoração', 'Escritório', 'Papelaria',
  'Bebês', 'Pet Shop', 'Saúde', 'Beleza', 'Vestuário', 'Calçados',
]

function assert(cond: boolean, msg: string) {
  console.log(`${cond ? '✓' : '✗ FALLO'} ${msg}`)
  if (!cond) process.exitCode = 1
}

async function main() {
  const db = new PrismaClient({ log: [] })

  // 1. BD limpia (orden inverso de dependencias)
  await db.auditLog.deleteMany({})
  await db.stockMovement.deleteMany({})
  await db.saleItem.deleteMany({})
  await db.sale.deleteMany({})
  await db.product.deleteMany({})
  await db.customer.deleteMany({})
  await db.category.deleteMany({})
  await db.user.deleteMany({})
  await db.branch.deleteMany({})
  await db.settings.deleteMany({})

  // 2. Categorías "ya existentes" con los mismos slugs
  const parents: { id: string; name: string }[] = []
  for (const n of CATEGORY_NAMES) {
    const c = await db.category.create({ data: { name: n, slug: catSlug(n), description: 'pre-existente' } })
    parents.push({ id: c.id, name: n })
  }
  // 3. Sub con slug de la versión antigua (sin NFD: "línea" con tilde)
  const oldSub = await db.category.create({
    data: { name: 'Smartphones Línea A', slug: `${catSlug('Smartphones')}-línea-a`, parentId: parents[0].id },
  })

  // 4. Primera corrida del seed masivo — antes fallaba aquí con P2003
  const summary = await seedMassive(db, (m) => console.log('[sim]', m))

  const totalCats = await db.category.count()
  const dupNames = await db.category.groupBy({ by: ['name'], _count: { name: true }, having: { name: { _count: { gt: 1 } } } })
  const oldSubStill = await db.category.findUnique({ where: { slug: oldSub.slug } })
  const subParentOk = oldSubStill ? await db.category.findUnique({ where: { id: oldSubStill.parentId! } }) : null

  assert(totalCats === 60, `categorías totales = ${totalCats} (esperado 60: 30 padres + 30 subs)`)
  assert(dupNames.length === 0, `sin categorías duplicadas por nombre (duplicadas: ${dupNames.length})`)
  assert(!!oldSubStill, 'la sub con slug antiguo sigue existiendo (reutilizada, no recreada)')
  assert(subParentOk?.name === 'Smartphones', 'el parentId de la sub antigua apunta a la categoría real')
  assert(summary.productos === 3000, `productos = ${summary.productos}`)
  assert(summary.clientes === 600, `clientes = ${summary.clientes}`)
  assert(summary.ventas === 4000, `ventas = ${summary.ventas}`)
  assert(summary.auditoria === 12000, `auditoría = ${summary.auditoria}`)

  // Segunda corrida: idempotente
  const s2 = await seedMassive(db, () => {})
  const t2 = await db.category.count()
  assert(t2 === 60, `re-corrída: categorías siguen = ${t2}`)
  assert(s2.ventas === 4000, `re-corrída: ventas siguen = ${s2.ventas}`)

  await db.$disconnect()
}

main().catch((e) => { console.error(e); process.exit(1) })
