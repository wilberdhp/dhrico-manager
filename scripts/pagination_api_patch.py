"""Añade paginación server-side dual (legacy array / envelope con ?page=) a las rutas GET."""
from pathlib import Path

BASE = Path('/home/z/my-project')

def patch(rel, replacements, add_import=True):
    p = BASE / rel
    src = p.read_text(encoding='utf-8')
    if add_import and "from '@/lib/pagination'" not in src:
        src = src.replace("import { getSessionFromRequest } from '@/lib/auth-jwt'",
                          "import { getSessionFromRequest } from '@/lib/auth-jwt'\nimport { parsePagination, paginated } from '@/lib/pagination'", 1)
    for old, new in replacements:
        if old not in src:
            print(f'  ⚠ NO ENCONTRADO en {rel}: {old[:60]!r}')
            continue
        src = src.replace(old, new, 1)
    p.write_text(src, encoding='utf-8')
    print(f'OK {rel}')

# ── products ──────────────────────────────────────────────────────────────────
patch('src/app/api/products/route.ts', [
    ("  const limit = parseInt(searchParams.get('limit') || '200')",
     "  const limit = parseInt(searchParams.get('limit') || '200')\n  const pg = parsePagination(new URL(req.url))"),
    ("""    orderBy: { name: 'asc' },
    take: limit,
  })""",
     """    orderBy: { name: 'asc' },
    skip: pg ? pg.skip : undefined,
    take: pg ? pg.take : limit,
  })

  const total = pg ? await db.product.count({ where }) : 0"""),
    ("""  if (!showCost) {
    return NextResponse.json(
      products.map((p) => ({
        ...p,
        costPrice: undefined,
        wholesalePrice: undefined,
        marginPct: undefined,
      }))
    )
  }

  return NextResponse.json(products)""",
     """  if (!showCost) {
    const sanitized = products.map((p) => ({
      ...p,
      costPrice: undefined,
      wholesalePrice: undefined,
      marginPct: undefined,
    }))
    return NextResponse.json(pg ? paginated(sanitized, total, pg) : sanitized)
  }

  return NextResponse.json(pg ? paginated(products, total, pg) : products)"""),
])

# ── sales ─────────────────────────────────────────────────────────────────────
patch('src/app/api/sales/route.ts', [
    ("  const limit = parseInt(searchParams.get('limit') || '200')",
     "  const limit = parseInt(searchParams.get('limit') || '200')\n  const pg = parsePagination(new URL(req.url))"),
    ("""    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  return NextResponse.json(sales)""",
     """    orderBy: { createdAt: 'desc' },
    skip: pg ? pg.skip : undefined,
    take: pg ? pg.take : limit,
  })

  const total = pg ? await db.sale.count({ where }) : 0
  return NextResponse.json(pg ? paginated(sales, total, pg) : sales)"""),
])

# ── customers ─────────────────────────────────────────────────────────────────
patch('src/app/api/customers/route.ts', [
    ("  const { searchParams } = new URL(req.url)",
     "  const { searchParams } = new URL(req.url)\n  const pg = parsePagination(new URL(req.url))"),
    ("""    orderBy: { name: 'asc' },
    take: 500,
  })

  return NextResponse.json(customers)""",
     """    orderBy: { name: 'asc' },
    skip: pg ? pg.skip : undefined,
    take: pg ? pg.take : 500,
  })

  const total = pg ? await db.customer.count({ where }) : 0
  return NextResponse.json(pg ? paginated(customers, total, pg) : customers)"""),
])

# ── users ─────────────────────────────────────────────────────────────────────
patch('src/app/api/users/route.ts', [
    ("""export async function GET(req: Request) {
  const session = await getSessionFromRequest(req)
  if (!session?.user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  if (!can(session, 'userManage')) {
    return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  }

  const users = await db.user.findMany({""",
     """export async function GET(req: Request) {
  const session = await getSessionFromRequest(req)
  if (!session?.user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })
  if (!can(session, 'userManage')) {
    return NextResponse.json({ error: 'Sem permissão' }, { status: 403 })
  }

  const pg = parsePagination(new URL(req.url))
  const users = await db.user.findMany({"""),
    ("""      branch: true,
    },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(users)""",
     """      branch: true,
    },
    orderBy: { createdAt: 'desc' },
    skip: pg ? pg.skip : undefined,
    take: pg ? pg.take : undefined,
  })
  const total = pg ? await db.user.count() : 0
  return NextResponse.json(pg ? paginated(users, total, pg) : users)"""),
])

# ── audit ─────────────────────────────────────────────────────────────────────
patch('src/app/api/audit/route.ts', [
    ("  const limit = parseInt(searchParams.get('limit') || '300')",
     "  const limit = parseInt(searchParams.get('limit') || '300')\n  const pg = parsePagination(new URL(req.url))"),
    ("""    orderBy: { createdAt: 'desc' },
    take: limit,
  })

  return NextResponse.json(logs)""",
     """    orderBy: { createdAt: 'desc' },
    skip: pg ? pg.skip : undefined,
    take: pg ? pg.take : limit,
  })

  const total = pg ? await db.auditLog.count({ where }) : 0
  return NextResponse.json(pg ? paginated(logs, total, pg) : logs)"""),
])

# ── stock-movements ───────────────────────────────────────────────────────────
patch('src/app/api/stock-movements/route.ts', [
    ("  const limit = parseInt(searchParams.get('limit') || '100')",
     "  const limit = parseInt(searchParams.get('limit') || '100')\n  const pg = parsePagination(new URL(req.url))"),
    ("""    orderBy: { createdAt: 'desc' },
    take: limit,
  })
  return NextResponse.json(movements)""",
     """    orderBy: { createdAt: 'desc' },
    skip: pg ? pg.skip : undefined,
    take: pg ? pg.take : limit,
  })

  const total = pg ? await db.stockMovement.count({ where }) : 0
  return NextResponse.json(pg ? paginated(movements, total, pg) : movements)"""),
])
