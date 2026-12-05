/* Carga .env del proyecto al importarse (bun lo hace automáticamente; node/tsx no).
   Importar ANTES de '@prisma/client' en los scripts CLI. */
import { readFileSync } from 'fs'
import { resolve } from 'path'

try {
  for (const line of readFileSync(resolve(process.cwd(), '.env'), 'utf8').split('\n')) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/)
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2].replace(/^"(.*)"$/, '$1')
  }
} catch { /* .env opcional */ }
