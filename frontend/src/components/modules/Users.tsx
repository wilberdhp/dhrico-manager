import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/api/client';
import { Plus, Pencil, Trash2 } from 'lucide-react';

export function Users() {
  const { data: users } = useQuery({
    queryKey: ['users'],
    queryFn: async () => (await api.get('/users')).data,
  });
  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: async () => (await api.get('/branches')).data,
  });
  const [editing, setEditing] = useState<any | null>(null);
  const [open, setOpen] = useState(false);

  return (
    <div className="space-y-4">
      <div className="flex justify-between">
        <p className="text-sm text-muted-foreground">Gestão de contas e papéis</p>
        <button onClick={() => { setEditing(null); setOpen(true); }}
          className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium flex items-center gap-2">
          <Plus className="w-4 h-4" /> Novo usuário
        </button>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50">
            <tr>
              <th className="text-left p-3">Usuário</th>
              <th className="text-left p-3">Papel</th>
              <th className="text-left p-3">Sucursal</th>
              <th className="text-center p-3">Desc. máx</th>
              <th className="text-left p-3">Estado</th>
              <th className="text-right p-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {users?.map((u: any) => (
              <tr key={u.id} className={!u.active ? 'opacity-50' : ''}>
                <td className="p-3"><div className="font-medium">{u.name}</div><div className="text-xs text-muted-foreground">{u.email}</div></td>
                <td className="p-3"><span className="text-xs px-2 py-0.5 rounded-full border">{u.role}</span></td>
                <td className="p-3 text-xs">{u.branch?.name || '—'}</td>
                <td className="p-3 text-center text-xs">{u.maxDiscountPct}%</td>
                <td className="p-3">{u.active ? <span className="text-xs text-br-green">Ativo</span> : <span className="text-xs text-muted-foreground">Inativo</span>}</td>
                <td className="p-3 text-right">
                  <button onClick={() => { setEditing(u); setOpen(true); }} className="p-1.5 hover:bg-muted rounded"><Pencil className="w-4 h-4" /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {open && <UserDialog user={editing} branches={branches || []} onClose={() => setOpen(false)} />}
    </div>
  );
}

function UserDialog({ user, branches, onClose }: { user: any | null; branches: any[]; onClose: () => void }) {
  const qc = useQueryClient();
  const isEdit = !!user;
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: '',
    role: user?.role || 'VENDEDOR',
    branchId: user?.branchId || '',
    active: user?.active ?? true,
    approved: user?.approved ?? true,
    maxDiscountPct: user?.maxDiscountPct || 0,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const payload: any = { ...form, branchId: form.branchId || null };
      if (!form.password) delete payload.password;
      if (isEdit) await api.put(`/users/${user.id}`, payload);
      else await api.post('/users', payload);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['users'] }); onClose(); },
    onError: (e) => alert(getErrorMessage(e)),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto scrollbar-thin">
        <div className="p-6 border-b border-border"><h2 className="text-lg font-bold text-br-blue">{isEdit ? 'Editar' : 'Novo'} usuário</h2></div>
        <div className="p-6 space-y-3">
          <div><label className="block text-sm mb-1">Nome *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background" /></div>
          <div><label className="block text-sm mb-1">E-mail *</label>
            <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} disabled={isEdit}
              className="w-full h-10 px-3 rounded-md border border-input bg-background disabled:opacity-50" /></div>
          <div><label className="block text-sm mb-1">{isEdit ? 'Nova senha' : 'Senha *'}</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="block text-sm mb-1">Papel</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background">
                <option value="SUPER_ADMIN">Super Administrador</option>
                <option value="ADMIN">Administrador</option>
                <option value="CONTADOR">Contador</option>
                <option value="VENDEDOR">Vendedor</option>
                <option value="ALMACENISTA">Almacenista</option>
              </select></div>
            <div><label className="block text-sm mb-1">Sucursal</label>
              <select value={form.branchId || 'none'} onChange={(e) => setForm({ ...form, branchId: e.target.value === 'none' ? '' : e.target.value })}
                className="w-full h-10 px-3 rounded-md border border-input bg-background">
                <option value="none">Sin sucursal</option>
                {branches.map((b: any) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select></div>
          </div>
          <div><label className="block text-sm mb-1">Descuento máximo (%)</label>
            <input type="number" min="0" max="100" value={form.maxDiscountPct}
              onChange={(e) => setForm({ ...form, maxDiscountPct: parseFloat(e.target.value) || 0 })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background" /></div>
        </div>
        <div className="p-6 border-t border-border flex justify-end gap-2">
          <button onClick={onClose} className="h-10 px-4 rounded-md border border-border">Cancelar</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !form.name || !form.email || (!isEdit && !form.password)}
            className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium disabled:opacity-50">
            {mutation.isPending ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </div>
    </div>
  );
}
