import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/api/client';
import { ShieldCheck, Trash2, Download } from 'lucide-react';

const ACTION_LABELS: Record<string, { label: string; color: string }> = {
  CREATE: { label: 'Criação', color: 'bg-br-green/15 text-br-green' },
  UPDATE: { label: 'Atualização', color: 'bg-br-blue/15 text-br-blue' },
  DELETE: { label: 'Exclusão', color: 'bg-destructive/15 text-destructive' },
  LOGIN: { label: 'Login', color: 'bg-br-green-light/20 text-br-green-dark' },
  LOGOUT: { label: 'Logout', color: 'bg-muted text-muted-foreground' },
  FAILED_LOGIN: { label: 'Login falho', color: 'bg-br-yellow/30 text-br-yellow-dark' },
  CANCEL_SALE: { label: 'Anulação', color: 'bg-destructive/15 text-destructive' },
  ROLE_CHANGE: { label: 'Mudança de papel', color: 'bg-br-yellow/30 text-br-yellow-dark' },
  PRICE_OVERRIDE: { label: 'Sobrepreço', color: 'bg-br-yellow/30 text-br-yellow-dark' },
  SETTINGS_CHANGE: { label: 'Config.', color: 'bg-br-blue/15 text-br-blue' },
  APPROVE_USER: { label: 'Aprovação', color: 'bg-br-green/15 text-br-green' },
  LOCK_ACCOUNT: { label: 'Bloqueio', color: 'bg-destructive/15 text-destructive' },
};

export function Audit() {
  const [actionFilter, setActionFilter] = useState('all');
  const [search, setSearch] = useState('');

  const { data: logs } = useQuery({
    queryKey: ['audit', actionFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (actionFilter !== 'all') params.set('action', actionFilter);
      return (await api.get('/audit', { params })).data;
    },
  });

  const filtered = logs?.filter((l: any) =>
    !search || l.description.toLowerCase().includes(search.toLowerCase()) ||
    l.user?.email?.toLowerCase().includes(search.toLowerCase())
  ) || [];

  function exportCSV() {
    const headers = ['Data', 'Usuário', 'Ação', 'Entidade', 'Descrição', 'IP'];
    const rows = filtered.map((l: any) => [
      new Date(l.createdAt).toLocaleString('pt-BR'),
      l.user?.email || 'sistema', l.action, l.entity,
      l.description.replace(/,/g, ';'), l.ip || '',
    ]);
    const csv = [headers, ...rows].map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `auditoria-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 justify-between">
        <div className="flex gap-2 flex-1">
          <input placeholder="Buscar..." value={search} onChange={(e) => setSearch(e.target.value)}
            className="flex-1 max-w-md h-10 px-3 rounded-md border border-input bg-background" />
          <select value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}
            className="h-10 px-3 rounded-md border border-input bg-background text-sm">
            <option value="all">Todas as ações</option>
            {Object.keys(ACTION_LABELS).map((a) => <option key={a} value={a}>{ACTION_LABELS[a].label}</option>)}
          </select>
        </div>
        <button onClick={exportCSV} className="h-10 px-4 rounded-md border border-border flex items-center gap-2">
          <Download className="w-4 h-4" /> Exportar CSV
        </button>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        <div className="overflow-x-auto max-h-[70vh] scrollbar-thin">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 sticky top-0">
              <tr>
                <th className="text-left p-3">Data</th>
                <th className="text-left p-3">Usuário</th>
                <th className="text-left p-3">Ação</th>
                <th className="text-left p-3">Descrição</th>
                <th className="text-left p-3">IP</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((l: any) => {
                const meta = ACTION_LABELS[l.action];
                return (
                  <tr key={l.id} className="border-t border-border">
                    <td className="p-3 text-xs text-muted-foreground whitespace-nowrap">{new Date(l.createdAt).toLocaleString('pt-BR')}</td>
                    <td className="p-3 text-xs">{l.user ? <div><div className="font-medium">{l.user.name}</div><div className="text-muted-foreground">{l.user.email}</div></div> : <span className="text-muted-foreground">sistema</span>}</td>
                    <td className="p-3"><span className={`text-xs px-2 py-0.5 rounded ${meta?.color || 'bg-muted'}`}>{meta?.label || l.action}</span></td>
                    <td className="p-3">{l.description}</td>
                    <td className="p-3 text-xs font-mono text-muted-foreground">{l.ip}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
