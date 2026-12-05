import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, getErrorMessage } from '@/api/client';
import { Save } from 'lucide-react';
import { useState } from 'react';

export function Settings() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: async () => (await api.get('/settings')).data,
  });

  const [form, setForm] = useState<any>(null);
  if (data && !form) setForm(data);

  const mutation = useMutation({
    mutationFn: async () => api.put('/settings', form),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['settings'] }); alert('Configurações salvas'); },
    onError: (e) => alert(getErrorMessage(e)),
  });

  if (isLoading || !form) return <div className="p-6 text-center text-muted-foreground">Carregando...</div>;

  return (
    <div className="space-y-4 max-w-4xl">
      <div className="rounded-lg border border-border p-4">
        <h3 className="font-bold text-br-blue mb-3">Dados da empresa</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Nome comercial" value={form.companyName} onChange={(v) => setForm({ ...form, companyName: v })} />
          <Field label="Razão social" value={form.legalName || ''} onChange={(v) => setForm({ ...form, legalName: v })} />
          <Field label="CNPJ" value={form.taxId || ''} onChange={(v) => setForm({ ...form, taxId: v })} />
          <Field label="Prefijo de factura" value={form.invoicePrefix} onChange={(v) => setForm({ ...form, invoicePrefix: v })} />
          <Field label="Moneda" value={form.currency} onChange={(v) => setForm({ ...form, currency: v })} />
          <Field label="Símbolo" value={form.currencySymbol} onChange={(v) => setForm({ ...form, currencySymbol: v })} />
        </div>
      </div>

      <div className="rounded-lg border border-border p-4">
        <h3 className="font-bold text-br-blue mb-3">Regras operacionais</h3>
        <div className="space-y-3">
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div><div className="font-medium text-sm">Permitir estoque negativo</div>
              <p className="text-xs text-muted-foreground">Permite vender mesmo sem estoque suficiente.</p></div>
            <input type="checkbox" checked={!!form.allowNegativeStock} onChange={(e) => setForm({ ...form, allowNegativeStock: e.target.checked })} />
          </label>
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div><div className="font-medium text-sm">Forçar horário laboral</div>
              <p className="text-xs text-muted-foreground">Bloqueia o POS para vendedores fora do horário.</p></div>
            <input type="checkbox" checked={!!form.enforceWorkHours} onChange={(e) => setForm({ ...form, enforceWorkHours: e.target.checked })} />
          </label>
          <label className="flex items-start justify-between gap-3 cursor-pointer">
            <div><div className="font-medium text-sm">Alertas de estoque baixo</div>
              <p className="text-xs text-muted-foreground">Mostra alertas no dashboard.</p></div>
            <input type="checkbox" checked={!!form.lowStockAlerts} onChange={(e) => setForm({ ...form, lowStockAlerts: e.target.checked })} />
          </label>
        </div>
      </div>

      <div className="rounded-lg border border-border p-4">
        <h3 className="font-bold text-br-blue mb-3">Seguridad de login</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Tentativas máximas" type="number" value={String(form.maxLoginAttempts)} onChange={(v) => setForm({ ...form, maxLoginAttempts: parseInt(v) || 5 })} />
          <Field label="Duración bloqueo (min)" type="number" value={String(form.lockMinutes)} onChange={(v) => setForm({ ...form, lockMinutes: parseInt(v) || 15 })} />
        </div>
      </div>

      <div className="sticky bottom-0 flex justify-end py-3 bg-background border-t">
        <button onClick={() => mutation.mutate()} disabled={mutation.isPending}
          className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium flex items-center gap-2 disabled:opacity-50">
          <Save className="w-4 h-4" /> {mutation.isPending ? 'Salvando...' : 'Salvar configurações'}
        </button>
      </div>
    </div>
  );
}

function Field({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="w-full h-10 px-3 rounded-md border border-input bg-background" />
    </div>
  );
}
