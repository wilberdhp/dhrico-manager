"""Migración NextAuth → JWT: reemplazo mecánico en rutas API y cliente.
- Server: getServerSession(authOptions) → getSessionFromRequest(req) (+ req en firmas sin él)
- Client: 'next-auth/react' → '@/lib/auth-client' (shim con la misma API)
"""
import re
from pathlib import Path

BASE = Path('/home/z/my-project')
API_ROUTES = [
    'src/app/api/branches/route.ts', 'src/app/api/users/route.ts', 'src/app/api/dashboard/route.ts',
    'src/app/api/stock-movements/route.ts', 'src/app/api/session/route.ts', 'src/app/api/settings/route.ts',
    'src/app/api/audit/route.ts', 'src/app/api/sales/[id]/invoice/route.ts', 'src/app/api/sales/route.ts',
    'src/app/api/customers/route.ts', 'src/app/api/categories/route.ts', 'src/app/api/products/route.ts',
]
CLIENT_FILES = [
    'src/components/providers.tsx', 'src/components/modules/pos.tsx', 'src/components/modules/dashboard.tsx',
    'src/components/modules/sales-history.tsx', 'src/components/modules/categories.tsx',
    'src/components/modules/audit.tsx', 'src/components/modules/products.tsx',
    'src/components/auth/login-screen.tsx', 'src/components/shell/app-shell.tsx',
    'src/components/shell/topbar.tsx', 'src/components/shell/branch-context.tsx',
    'src/components/shell/sidebar.tsx', 'src/lib/realtime.ts',
]

added_req = []
for rel in API_ROUTES:
    p = BASE / rel
    src = p.read_text(encoding='utf-8')
    orig = src

    # Imports: una línea nueva única (evita duplicados)
    src = re.sub(r"import \{ getServerSession \} from 'next-auth'\n", '', src)
    src = re.sub(r"import \{ authOptions \} from '@/lib/auth'\n", '', src)
    if "from '@/lib/auth-jwt'" not in src:
        src = src.replace("import { NextResponse } from 'next/server'",
                          "import { NextResponse } from 'next/server'\nimport { getSessionFromRequest } from '@/lib/auth-jwt'", 1)

    # Llamadas
    src = src.replace('await getServerSession(authOptions)', 'await getSessionFromRequest(req)')
    src = src.replace('getServerSession(authOptions)', 'getSessionFromRequest(req)')

    # Handlers sin req: añadir req: Request
    def add_req(m):
        method, before, after = m.group(1), m.group(2), m.group(4)
        sig = before + after
        if 'req' in sig:
            return m.group(0)
        added_req.append(f'{rel}:{method}')
        return f'export async function {method}({before}{after}req: Request)'

    src = re.sub(r'export async function (GET|POST|PUT|DELETE|PATCH)\(([^{)]*?)(\))(\s*{)', add_req, src)
    # caso GET() simple — el regex anterior captura () vacío: before='', after='' → añade req
    # Normalizar dobles espacios en firma
    src = re.sub(r'\(  +', '(', src)

    if src != orig:
        p.write_text(src, encoding='utf-8')
        print(f'Server OK: {rel}')

for rel in CLIENT_FILES:
    p = BASE / rel
    src = p.read_text(encoding='utf-8')
    if "from 'next-auth/react'" in src:
        src = src.replace("from 'next-auth/react'", "from '@/lib/auth-client'")
        p.write_text(src, encoding='utf-8')
        print(f'Client OK: {rel}')

print('\nHandlers con req añadido:')
for x in added_req:
    print('  ', x)
