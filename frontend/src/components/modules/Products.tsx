import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';
import { api, getErrorMessage } from '@/api/client';
import { Plus, Search, Pencil, Trash2, Package, AlertTriangle } from 'lucide-react';

interface Product { id: string; sku: string; barcode: string | null; name: string; description?: string | null; costPrice?: number; salePrice: number; wholesalePrice?: number; minStock: number; maxStock: number; currentStock: number; active: boolean; categoryId: string | null; category: { id: string; name: string; isActive: boolean } | null }

export function Products() {
  const { user } = useAuth();
  const role = user?.role;
  const canSeeCost = role !== 'VENDEDOR';
  const canEdit = ['SUPER_ADMIN', 'ADMIN', 'ALMACENISTA'].includes(role || '');

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Product | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  const branchId = (window as any).__activeBranchId || '';
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ['products', search, branchId],
    queryFn: async () => {
      const params = new URLSearchParams({ search });
      if (branchId) params.set('branchId', branchId);
      const res = await api.get('/products', { params });
      return res.data;
    },
  });

  function handleNew() { setEditing(null); setDialogOpen(true); }
  function handleEdit(p: Product) { setEditing(p); setDialogOpen(true); }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="flex flex-1 gap-2">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              placeholder="Buscar por SKU, código ou nome..."
              className="w-full h-10 pl-9 pr-3 rounded-md border border-input bg-background"
              value={search} onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
        {canEdit && (
          <button onClick={handleNew} className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium flex items-center gap-2">
            <Plus className="w-4 h-4" /> Novo produto
          </button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total de produtos" value={String(products?.length || 0)} icon={<Package className="w-4 h-4" />} />
        <StatCard label="Estoque baixo" value={String(products?.filter((p) => p.currentStock <= 0).length || 0)} icon={<AlertTriangle className="w-4 h-4" />} />
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        {isLoading ? (
          <div className="p-6 text-center text-sm text-muted-foreground">Carregando...</div>
        ) : !products || products.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Package className="w-10 h-10 mx-auto mb-2 opacity-40" /> Nenhum produto encontrado
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium">SKU</th>
                  <th className="text-left p-3 font-medium">Produto</th>
                  <th className="text-left p-3 font-medium">Categoria</th>
                  <th className="text-right p-3 font-medium">Preço venda</th>
                  {canSeeCost && <th className="text-right p-3 font-medium">Custo</th>}
                  <th className="text-center p-3 font-medium">Estoque</th>
                  {canEdit && <th className="text-right p-3 font-medium">Ações</th>}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className={!p.active ? 'opacity-50' : ''}>
                    <td className="p-3 font-mono text-xs">{p.sku}</td>
                    <td className="p-3">
                      <div className="font-medium">{p.name}</div>
                      {p.barcode && <div className="text-xs text-muted-foreground">{p.barcode}</div>}
                    </td>
                    <td className="p-3">
                      {p.category ? (
                        <span className="text-xs px-2 py-0.5 rounded border">
                          {p.category.name}
                          {!p.category.isActive && <span className="ml-1 text-muted-foreground italic">(Inactiva)</span>}
                        </span>
                      ) : <span className="text-xs text-muted-foreground">—</span>}
                    </td>
                    <td className="p-3 text-right font-semibold text-br-green">R$ {p.salePrice.toFixed(2)}</td>
                    {canSeeCost && <td className="p-3 text-right text-muted-foreground">R$ {p.costPrice?.toFixed(2)}</td>}
                    <td className="p-3 text-center font-bold">{p.currentStock}</td>
                    {canEdit && (
                      <td className="p-3 text-right">
                        <button onClick={() => handleEdit(p)} className="p-1.5 hover:bg-muted rounded"><Pencil className="w-4 h-4" /></button>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {canEdit && dialogOpen && (
        <ProductDialog
          product={editing}
          onClose={() => setDialogOpen(false)}
        />
      )}
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border p-4 flex items-center gap-3">
      <div className="w-9 h-9 rounded-lg bg-br-green/15 flex items-center justify-center text-br-green">{icon}</div>
      <div>
        <div className="text-xs text-muted-foreground">{label}</div>
        <div className="font-bold text-br-blue">{value}</div>
      </div>
    </div>
  );
}

// ============ MEJORA 1: Dialog con validación asíncrona de barcode ============
function ProductDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const qc = useQueryClient();
  const isEdit = !!product;
  const [form, setForm] = useState(() => ({
    sku: product?.sku || '',
    barcode: product?.barcode || '',
    name: product?.name || '',
    description: product?.description || '',
    costPrice: product?.costPrice || 0,
    salePrice: product?.salePrice || 0,
    wholesalePrice: product?.wholesalePrice || 0,
    minStock: product?.minStock || 0,
    maxStock: product?.maxStock || 0,
    currentStock: product?.currentStock || 0,
    categoryId: product?.categoryId || '',
  }));

  // MEJORA 1: estado de validación asíncrona del barcode
  const [barcodeStatus, setBarcodeStatus] = useState<{ checked: boolean; available: boolean; checking: boolean }>({
    checked: !product?.barcode, // si no hay barcode inicial, se considera disponible
    available: true,
    checking: false,
  });

  // Validación asíncrona al perder el foco del campo barcode
  async function checkBarcode() {
    const v = form.barcode.trim();
    if (!v) {
      setBarcodeStatus({ checked: true, available: true, checking: false });
      return;
    }
    setBarcodeStatus({ checked: false, available: false, checking: true });
    try {
      const res = await api.get('/products/check-barcode', {
        params: { barcode: v, excludeId: isEdit ? product!.id : undefined },
      });
      setBarcodeStatus({ checked: true, available: res.data.available, checking: false });
    } catch {
      setBarcodeStatus({ checked: false, available: false, checking: false });
    }
  }

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = { ...form, categoryId: form.categoryId || null };
      if (isEdit) {
        await api.put(`/products/${product!.id}`, payload);
      } else {
        await api.post('/products', payload);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] });
      onClose();
    },
    onError: (e) => alert(getErrorMessage(e)),
  });

  // MEJORA 1: bloquea el envío si el barcode está siendo verificado o no está disponible
  const barcodeBlocked = barcodeStatus.checking || (!barcodeStatus.checked && !!form.barcode.trim()) || (!barcodeStatus.available && !!form.barcode.trim());

  const { data: categories } = useQuery({
    queryKey: ['categories-for-selectors'],
    queryFn: async () => (await api.get('/categories/for-selectors')).data,
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-thin">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-bold text-br-blue">{isEdit ? 'Editar produto' : 'Novo produto'}</h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground">✕</button>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">SKU *</label>
              <input
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
                disabled={isEdit}
                className="w-full h-10 px-3 rounded-md border border-input bg-background disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Código de barras</label>
              <input
                value={form.barcode}
                onChange={(e) => {
                  setForm({ ...form, barcode: e.target.value });
                  setBarcodeStatus({ checked: false, available: false, checking: false });
                }}
                onBlur={checkBarcode}
                className={`w-full h-10 px-3 rounded-md border bg-background ${
                  barcodeStatus.checked && !barcodeStatus.available ? 'border-destructive' :
                  barcodeStatus.checked && barcodeStatus.available && form.barcode.trim() ? 'border-br-green' :
                  'border-input'
                }`}
                placeholder="7890001"
              />
              {/* MEJORA 1: feedback visual de la validación asíncrona */}
              {barcodeStatus.checking && (
                <p className="text-xs text-muted-foreground mt-1">Verificando...</p>
              )}
              {barcodeStatus.checked && !barcodeStatus.available && (
                <p className="text-xs text-destructive mt-1">⚠ Ya existe un producto con este código de barras</p>
              )}
              {barcodeStatus.checked && barcodeStatus.available && form.barcode.trim() && (
                <p className="text-xs text-br-green mt-1">✓ Código disponible</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Nome *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Custo</label>
              <input type="number" step="0.01" value={form.costPrice}
                onChange={(e) => setForm({ ...form, costPrice: parseFloat(e.target.value) || 0 })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Venda</label>
              <input type="number" step="0.01" value={form.salePrice}
                onChange={(e) => setForm({ ...form, salePrice: parseFloat(e.target.value) || 0 })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Atacado</label>
              <input type="number" step="0.01" value={form.wholesalePrice}
                onChange={(e) => setForm({ ...form, wholesalePrice: parseFloat(e.target.value) || 0 })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background" />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-sm font-medium mb-1">Estoque atual</label>
              <input type="number" value={form.currentStock} disabled={isEdit}
                onChange={(e) => setForm({ ...form, currentStock: parseInt(e.target.value) || 0 })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background disabled:opacity-50" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Mínimo</label>
              <input type="number" value={form.minStock}
                onChange={(e) => setForm({ ...form, minStock: parseInt(e.target.value) || 0 })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Máximo</label>
              <input type="number" value={form.maxStock}
                onChange={(e) => setForm({ ...form, maxStock: parseInt(e.target.value) || 0 })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-1">Categoria</label>
            {/* MEJORA 2: solo muestra categorías activas y no eliminadas (for-selectors endpoint) */}
            <select
              value={form.categoryId || 'none'}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value === 'none' ? '' : e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background"
            >
              <option value="none">Sem categoria</option>
              {categories?.map((c: any) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="p-6 border-t border-border flex justify-end gap-2">
          <button onClick={onClose} className="h-10 px-4 rounded-md border border-border">Cancelar</button>
          <button
            onClick={() => mutation.mutate()}
            disabled={mutation.isPending || !form.sku || !form.name || barcodeBlocked}
            className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium disabled:opacity-50"
          >
            {mutation.isPending ? 'Salvando...' : isEdit ? 'Salvar' : 'Criar'}
          </button>
        </div>
      </div>
    </div>
  );
}
