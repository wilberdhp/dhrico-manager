/**
 * Script: Detección y limpieza de códigos de barras duplicados.
 *
 * Uso: npx ts-node src/scripts/check-duplicate-barcodes.ts
 *
 * Si se encuentran duplicados, el script:
 *   1. Los lista con detalles.
 *   2. Sugiere comandos SQL para limpiarlos.
 *   3. Opcionalmente (--fix) los limpia automáticamente dejando solo el más reciente.
 *
 * Esto es necesario porque la migración añade @@unique([barcode]) al esquema Prisma.
 * Si la base de datos original tenía códigos de barras duplicados (lo cual era
 * posible porque no había restricción unique), la migración fallará.
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔍 Buscando códigos de barras duplicados...\n');

  // Busca barcodes duplicados (excluyendo null y vacíos)
  const duplicates = await prisma.$queryRaw<Array<{ barcode: string; count: bigint }>>`
    SELECT barcode, COUNT(*) as count
    FROM "Product"
    WHERE barcode IS NOT NULL AND barcode != ''
    GROUP BY barcode
    HAVING COUNT(*) > 1
    ORDER BY count DESC
  `;

  if (duplicates.length === 0) {
    console.log('✅ No se encontraron códigos de barras duplicados.');
    console.log('   La migración con @@unique([barcode]) se puede aplicar sin problemas.');
    return;
  }

  console.log(`⚠️  Se encontraron ${duplicates.length} código(s) de barras duplicado(s):\n`);

  for (const dup of duplicates) {
    const barcode = dup.barcode;
    const count = Number(dup.count);
    console.log(`📦 Código de barras: "${barcode}" — ${count} productos`);

    const products = await prisma.product.findMany({
      where: { barcode },
      select: { id: true, sku: true, name: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });

    products.forEach((p, i) => {
      console.log(`   ${i === 0 ? '✅' : '❌'} ${p.sku} — ${p.name} (${p.id})`);
    });
    console.log('');
  }

  console.log('\n📋 Sugerencias para limpiar:');
  console.log('   Opción A (manual): Elimina o vacía el barcode de los productos marcados con ❌');
  console.log('   Opción B (automática): Ejecuta este script con --fix');
  console.log('\n   Comandos SQL manuales:');

  for (const dup of duplicates) {
    const products = await prisma.product.findMany({
      where: { barcode: dup.barcode },
      select: { id: true },
      orderBy: { createdAt: 'desc' },
    });
    const [, ...toNull] = products;
    for (const p of toNull) {
      console.log(`   UPDATE "Product" SET barcode = NULL WHERE id = '${p.id}';`);
    }
  }

  if (process.argv.includes('--fix')) {
    console.log('\n🔧 Aplicando corrección automática...');
    let fixed = 0;
    for (const dup of duplicates) {
      const products = await prisma.product.findMany({
        where: { barcode: dup.barcode },
        select: { id: true },
        orderBy: { createdAt: 'desc' },
      });
      const [, ...toNull] = products;
      for (const p of toNull) {
        await prisma.product.update({ where: { id: p.id }, data: { barcode: null } });
        fixed++;
      }
    }
    console.log(`✅ ${fixed} producto(s) actualizado(s). Barcode duplicados eliminados.`);
    console.log('   Ahora puedes aplicar la migración con prisma migrate dev.');
  } else {
    console.log('\n💡 Para aplicar la corrección automática, ejecuta:');
    console.log('   npx ts-node src/scripts/check-duplicate-barcodes.ts --fix');
  }
}

main()
  .catch((e) => { console.error('❌ Error:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
