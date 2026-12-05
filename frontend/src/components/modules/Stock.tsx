import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/api/client';
import { ArrowLeftRight, Plus } from 'lucide-react';

export function Stock() {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('all');
  const branchId = (window as any).__activeBranchId || '';

  const { data: movements } = useQuery({
    queryKey: ['movements', filter, branchId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filter !== 'all') params.set('type', filter);
      if (branchId) params.set('branchId', branchId);
      return (await api.get('/stock-movements', { params })).data;
    },
  });

  const TYPE_LABELS: Record<string, string> = {
    ENTRADA: 'Entrada', SALIDA: 'Saída', AJUSTE: 'Ajuste', COMPRA: 'Compra', VENTA: 'Venda', ANULACION: 'Anulação',
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between gap-2 flex-wrap">
        <div className="flex gap-2 flex-wrap">
          {['all', 'ENTRADA', 'SALIDA', 'AJUSTE', 'COMPRA'].map((t) => (
            <button key={t} onClick={() => setFilter(t)}
              className={`h-8 px-3 text-xs rounded-md border ${filter === t ? 'bg-br-green text-white border-br-green' : 'border-border'}`}>
              {t === 'all' ? 'Todos' : TYPE_LABELS[t]}
            </button>
          ))}
        </div>
        <button onClick={() => setOpen(true)} className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium flex items-center gap-2">
          <Plus className="w-4 h-4" /> Novo movimento
        </button>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-3">Tipo</th>
              <th className="text-left p-3">Produto</th>
              <th className="text-center p-3">Qtd</th>
              <th className="text-left p-3">Motivo</th>
              <th className="text-left p-3">Data</th>
            </tr>
          </thead>
          <tbody>
            {movements?.map((m: any) => (
              <tr key={m.id}>
                <td className="p-3"><span className={`text-xs px-2 py-0.5 rounded-full ${m.quantity > 0 ? 'bg-br-green/15 text-br-green' : 'bg-destructive/15 text-destructive'}`}>
                  {TYPE_LABELS[m.type] || m.type}
                </span></td>
                <td className="p-3"><div className="font-medium">{m.product.name}</div><div className="text-xs text-muted-foreground font-mono">{m.product.sku}</div></td>
                <td className={`p-3 text-center font-bold ${m.quantity > 0 ? 'text-br-green' : 'text-destructive'}`}>{m.quantity > 0 ? '+' : ''}{m.quantity}</td>
                <td className="p-3 text-sm text-muted-foreground">{m.reason || '—'}</td>
                <td className="p-3 text-xs text-muted-foreground">{new Date(m.createdAt).toLocaleString('pt-BR')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && <MovementDialog onClose={() => setOpen(false)} />}
    </div>
  );
}

function MovementDialog({ onClose }: { onClose: () => void }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({ productId: '', type: 'ENTRADA', quantity: 1, reason: '' });

  const { data: products } = useQuery({
    queryKey: ['products-stock'],
    queryFn: async () => (await api.get('/products?limit=500')).data,
  });

  const mutation = useMutation({
    mutationFn: async () => api.post('/stock-movements', form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['movements'] }); qc.invalidateQueries({ queryKey: ['products'] }); onClose(); },
    onError: (e) => alert(getErrorMessage(e)),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-border"><h2 className="text-lg font-bold text-br-blue">Nova movimentação</h2></div>
        <div className="p-6 space-y-3">
          <div><label className="block text-sm mb-1">Produto *</label>
            <select value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background">
              <option value="">Selecione</option>
              {products?.map((p: any) => <option key={p.id} value={p.id}>{p.name} (Estoque: {p.currentStock})</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm mb-1">Tipo</label>
              <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background">
                <option value="ENTRADA">Entrada</option>
                <option value="SALIDA">Saída</option>
                <option value="AJUSTE">Ajuste</option>
                <option value="COMPRA">Compra</option>
              </select></div>
            <div><label className="block text-sm mb-1">Quantidade</label>
              <input type="number" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: parseInt(e.target.value) || 0 })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background" /></div>
          </div>
          <div><label className="block text-sm mb-1">Motivo</label>
            <textarea value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} rows={2}
              className="w-full p-3 rounded-md border border-input bg-background" /></div>
        </div>
        <div className="p-6 border-t border-border flex justify-end gap-2">
          <button onClick={onClose} className="h-10 px-4 rounded-md border border-border">Cancelar</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !form.productId}
            className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium disabled:opacity-50">
            {mutation.isPending ? 'Registrando...' : 'Registrar'}
          </button>
        </div>
      </div>
    </div>
  );
}
