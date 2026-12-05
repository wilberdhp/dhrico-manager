import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';
import { api, getErrorMessage } from '@/api/client';
import { Plus, Search, Pencil, Users } from 'lucide-react';

export function Customers() {
  const { user } = useAuth();
  const role = user?.role;
  const branchId = (window as any).__activeBranchId || '';
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);

  const { data: customers, isLoading } = useQuery({
    queryKey: ['customers', search, branchId],
    queryFn: async () => {
      const params = new URLSearchParams({ search });
      if (branchId) params.set('branchId', branchId);
      return (await api.get('/customers', { params })).data;
    },
  });

  if (isLoading) return <div className="p-6 text-center text-muted-foreground">Carregando...</div>;

  return (
    <div className="space-y-4">
      <div className="flex justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="w-full h-10 pl-9 pr-3 rounded-md border border-input bg-background" />
        </div>
        {role !== 'ALMACENISTA' && (
          <button onClick={() => { setEditing(null); setOpen(true); }}
            className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium flex items-center gap-2">
            <Plus className="w-4 h-4" /> Novo cliente
          </button>
        )}
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        {!customers || customers.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <Users className="w-10 h-10 mx-auto mb-2 opacity-40" /> Nenhum cliente encontrado
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3">Nome</th>
                  <th className="text-left p-3">Tipo</th>
                  <th className="text-left p-3">Contato</th>
                  <th className="text-left p-3">Documento</th>
                  <th className="text-right p-3">Ações</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((c: any) => (
                  <tr key={c.id}>
                    <td className="p-3 font-medium">{c.name}</td>
                    <td className="p-3 text-xs">{c.type}</td>
                    <td className="p-3 text-xs">{c.phone || c.email || '—'}</td>
                    <td className="p-3 text-xs">{c.docNumber || '—'}</td>
                    <td className="p-3 text-right">
                      <button onClick={() => { setEditing(c); setOpen(true); }} className="p-1.5 hover:bg-muted rounded">
                        <Pencil className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && <CustomerDialog customer={editing} onClose={() => setOpen(false)} />}
    </div>
  );
}

function CustomerDialog({ customer, onClose }: { customer: any | null; onClose: () => void }) {
  const qc = useQueryClient();
  const isEdit = !!customer;
  const [form, setForm] = useState({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    type: customer?.type || 'PESSOA_NATURAL',
    docNumber: customer?.docNumber || '',
    address: customer?.address || '',
    notes: customer?.notes || '',
  });

  const mutation = useMutation({
    mutationFn: async () => {
      if (isEdit) await api.put(`/customers/${customer.id}`, form);
      else await api.post('/customers', form);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); onClose(); },
    onError: (e) => alert(getErrorMessage(e)),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-border"><h2 className="text-lg font-bold text-br-blue">{isEdit ? 'Editar' : 'Novo'} cliente</h2></div>
        <div className="p-6 space-y-3">
          <div><label className="block text-sm mb-1">Nome *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm mb-1">Telefone</label>
              <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background" /></div>
            <div><label className="block text-sm mb-1">Documento</label>
              <input value={form.docNumber} onChange={(e) => setForm({ ...form, docNumber: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background" /></div>
          </div>
          <div><label className="block text-sm mb-1">Email</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background" /></div>
        </div>
        <div className="p-6 border-t border-border flex justify-end gap-2">
          <button onClick={onClose} className="h-10 px-4 rounded-md border border-border">Cancelar</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !form.name}
            className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium disabled:opacity-50">
            {mutation.isPending ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}
