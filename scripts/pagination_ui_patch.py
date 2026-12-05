"""Integra paginación + lazy load en los 5 módulos restantes y añade ?search= a la API de auditoría."""
import re
from pathlib import Path

BASE = Path('/home/z/my-project')
HOOK_IMPORT = "import { usePagedQuery, useDebounced, TablePagination } from '@/lib/table-pagination'\n"

def patch(rel, replacements, table_end_after_map=True, table_end=None):
    p = BASE / rel
    src = p.read_text(encoding='utf-8')
    if HOOK_IMPORT not in src:
        src = src.replace("from '@tanstack/react-query'\n", "from '@tanstack/react-query'\n" + HOOK_IMPORT, 1)
    for old, new in replacements:
        if old not in src:
            print(f'  ⚠ NO ENCONTRADO en {rel}: {old[:70]!r}')
            continue
        src = src.replace(old, new, 1)

    # Insertar TablePagination tras el </Table> que cierra la tabla del listado
    if table_end_after_map:
        m = re.search(r'\.map\(', src)
        if m:
            end_pat = re.compile(r'</Table>\n(\s*)</div>')
            em = end_pat.search(src, m.start())
            if em:
                indent = '              '
                block = f'</Table>\n{indent}<TablePagination\n{indent}  page={{{table_end["page"]}}}\n{indent}  pageSize={{{table_end["pageSize"]}}}\n{indent}  totalPages={{{table_end["totalPages"]}}}\n{indent}  total={{{table_end["total"]}}}\n{indent}  onPage={{setPage}}\n{indent}  onPageSize={{setPageSize}}\n{indent}/>\n{em.group(1)}</div>'
                src = src[:em.start()] + block + src[em.end():]
            else:
                print(f'  ⚠ cierre de tabla no encontrado en {rel}')
    p.write_text(src, encoding='utf-8')
    print(f'OK {rel}')

# ── sales-history ─────────────────────────────────────────────────────────────
patch('src/components/modules/sales-history.tsx', [
    ("  const { data: sales, isLoading } = useQuery<Sale[]>({\n    queryKey: ['sales', search, statusFilter, paymentFilter, activeBranchId],\n    queryFn: async () => {\n      const params = new URLSearchParams()\n      if (search) params.set('search', search)\n      if (statusFilter !== 'all') params.set('status', statusFilter)\n      if (paymentFilter !== 'all') params.set('payment', paymentFilter)\n      if (activeBranchId) params.set('branchId', activeBranchId)\n      const res = await fetch(`/api/sales?${params}`)\n      if (!res.ok) throw new Error('Falha ao carregar vendas')\n      return res.json()\n    },\n  })",
     "  const debouncedSearch = useDebounced(search)\n\n  // Carga diferida: solo la página visible\n  const {\n    data: sales, total, totalPages, page, pageSize, setPage, setPageSize, isLoading,\n  } = usePagedQuery<Sale>(\n    ['sales', debouncedSearch, statusFilter, paymentFilter, activeBranchId],\n    () => {\n      const params = new URLSearchParams({ search: debouncedSearch })\n      if (statusFilter !== 'all') params.set('status', statusFilter)\n      if (paymentFilter !== 'all') params.set('payment', paymentFilter)\n      if (activeBranchId) params.set('branchId', activeBranchId)\n      return `/api/sales?${params}`\n    },\n    (raw) => raw as Sale\n  )"),
], table_end={'page': 'page', 'pageSize': 'pageSize', 'totalPages': 'totalPages', 'total': 'total'})

# ── customers ─────────────────────────────────────────────────────────────────
patch('src/components/modules/customers.tsx', [
    ("  const { data: customers, isLoading } = useQuery<Customer[]>({\n    queryKey: ['customers', search, activeBranchId],\n    queryFn: async () => {\n      const params = new URLSearchParams({ search })\n      if (activeBranchId) params.set('branchId', activeBranchId)\n      const res = await fetch(`/api/customers?${params}`)\n      if (!res.ok) {\n        const err = await res.json()\n        throw new Error(err.error)\n      }\n      return res.json()\n    },",
     "  const debouncedSearch = useDebounced(search)\n\n  // Carga diferida: solo la página visible\n  const {\n    data: customers, total, totalPages, page, pageSize, setPage, setPageSize, isLoading,\n  } = usePagedQuery<Customer>(\n    ['customers', debouncedSearch, activeBranchId],\n    () => {\n      const params = new URLSearchParams({ search: debouncedSearch })\n      if (activeBranchId) params.set('branchId', activeBranchId)\n      return `/api/customers?${params}`\n    },\n    (raw) => raw as Customer\n  ),"),
], table_end={'page': 'page', 'pageSize': 'pageSize', 'totalPages': 'totalPages', 'total': 'total'})

# ── users ─────────────────────────────────────────────────────────────────────
patch('src/components/modules/users.tsx', [
    ("  const { data: users, isLoading } = useQuery<UserRow[]>({\n    queryKey: ['users'],\n    queryFn: async () => {\n      const res = await fetch('/api/users')\n      if (!res.ok) throw new Error('Falha ao carregar usuários')\n      return res.json()\n    },\n  })",
     "  // Carga diferida: solo la página visible\n  const {\n    data: users, total, totalPages, page, pageSize, setPage, setPageSize, isLoading,\n  } = usePagedQuery<UserRow>(\n    ['users'],\n    () => '/api/users',\n    (raw) => raw as UserRow\n  )"),
], table_end={'page': 'page', 'pageSize': 'pageSize', 'totalPages': 'totalPages', 'total': 'total'})

# ── audit ─────────────────────────────────────────────────────────────────────
patch('src/components/modules/audit.tsx', [
    ("  const { data: logs, isLoading } = useQuery<AuditEntry[]>({\n    queryKey: ['audit', actionFilter, search],\n    queryFn: async () => {\n      const params = new URLSearchParams()\n      if (actionFilter !== 'all') params.set('action', actionFilter)\n      const res = await fetch(`/api/audit?${params}&limit=500`)\n      if (!res.ok) throw new Error('Falha ao carregar auditoria')\n      const data = await res.json()\n      // Client-side search for description\n      if (search) return data.filter((l: AuditEntry) => l.description.toLowerCase().includes(search.toLowerCase()))\n      return data\n    },\n  })",
     "  const debouncedSearch = useDebounced(search)\n\n  // Carga diferida: solo la página visible; búsqueda server-side por descripción\n  const {\n    data: logs, total, totalPages, page, pageSize, setPage, setPageSize, isLoading,\n  } = usePagedQuery<AuditEntry>(\n    ['audit', actionFilter, debouncedSearch],\n    () => {\n      const params = new URLSearchParams()\n      if (actionFilter !== 'all') params.set('action', actionFilter)\n      if (debouncedSearch) params.set('search', debouncedSearch)\n      return `/api/audit?${params}`\n    },\n    (raw) => raw as AuditEntry\n  )"),
    ("""  function exportCSV() {
    if (!logs) return
    const headers = ['Data', 'Usuário', 'Ação', 'Entidade', 'Descrição', 'IP']
    const rows = logs.map((l) => [""",
     """  async function exportCSV() {
    // Exporta el histórico completo (modo legacy de la API, hasta 500 registros)
    const params = new URLSearchParams({ limit: '500' })
    if (actionFilter !== 'all') params.set('action', actionFilter)
    if (debouncedSearch) params.set('search', debouncedSearch)
    const all: AuditEntry[] = await fetch(`/api/audit?${params}`).then((r) => (r.ok ? r.json() : []))
    const headers = ['Data', 'Usuário', 'Ação', 'Entidade', 'Descrição', 'IP']
    const rows = all.map((l) => ["""),
], table_end={'page': 'page', 'pageSize': 'pageSize', 'totalPages': 'totalPages', 'total': 'total'})

# ── stock ─────────────────────────────────────────────────────────────────────
patch('src/components/modules/stock.tsx', [
    ("  const { data: movements, isLoading } = useQuery<Movement[]>({\n    queryKey: ['movements', filter, activeBranchId],\n    queryFn: async () => {\n      const params = new URLSearchParams()\n      if (filter !== 'all') params.set('type', filter)\n      if (activeBranchId) params.set('branchId', activeBranchId)\n      const res = await fetch(`/api/stock-movements?${params}`)\n      if (!res.ok) throw new Error('Falha ao carregar movimentos')\n      return res.json()\n    },\n  })",
     "  // Carga diferida: solo la página visible\n  const {\n    data: movements, total, totalPages, page, pageSize, setPage, setPageSize, isLoading,\n  } = usePagedQuery<Movement>(\n    ['movements', filter, activeBranchId],\n    () => {\n      const params = new URLSearchParams()\n      if (filter !== 'all') params.set('type', filter)\n      if (activeBranchId) params.set('branchId', activeBranchId)\n      return `/api/stock-movements?${params}`\n    },\n    (raw) => raw as Movement\n  )"),
], table_end={'page': 'page', 'pageSize': 'pageSize', 'totalPages': 'totalPages', 'total': 'total'})
