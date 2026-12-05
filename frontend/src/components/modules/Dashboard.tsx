import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';
import { api } from '@/api/client';
import { formatBRL, formatDateBR } from '@/lib/utils';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend } from 'recharts';
import { TrendingUp, DollarSign, Receipt, Trophy, AlertTriangle } from 'lucide-react';

const COLORS = ['#009739', '#FEDD00', '#002776', '#00b04f', '#1a3a8a'];

export function Dashboard() {
  const { user } = useAuth();
  const branchId = (window as any).__activeBranchId || '';

  const { data, isLoading } = useQuery({
    queryKey: ['dashboard', branchId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (branchId) params.set('branchId', branchId);
      return (await api.get('/dashboard', { params })).data;
    },
  });

  if (isLoading) return <div className="p-6 text-center text-muted-foreground">Carregando dashboard...</div>;
  if (!data) return null;

  const k = data.kpis;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-br-gradient p-5 sm:p-6 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-br-yellow/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/4" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img src="/logo-dhrico.png" alt="DHRICO" className="h-14 w-auto rounded-lg bg-white p-1.5 shadow-md hidden sm:block" />
            <div>
              <h2 className="text-2xl font-bold mb-1">Olá, {user?.name?.split(' ')[0]}! 👋</h2>
              <p className="text-white/85 text-sm">Visão operacional do negócio.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi title="Vendas hoje" value={formatBRL(k.todayTotal)} sub={`${k.todayCount} vendas`} icon={<DollarSign className="w-5 h-5" />} />
        <Kpi title="Vendas no mês" value={formatBRL(k.monthTotal)} sub={`${k.monthCount} vendas`} icon={<Receipt className="w-5 h-5" />} />
        <Kpi title="Ticket médio" value={formatBRL(k.avgTicket)} sub="por venda hoje" icon={<TrendingUp className="w-5 h-5" />} />
        {k.marginPct !== null ? (
          <Kpi title="Margem estimada" value={`${k.marginPct.toFixed(1)}%`} sub="últimos 30 dias" icon={<Trophy className="w-5 h-5" />} />
        ) : (
          <Kpi title="Vendas no ano" value={formatBRL(k.yearTotal)} sub={`${k.yearCount} vendas`} icon={<Trophy className="w-5 h-5" />} />
        )}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2 rounded-lg border border-border p-4">
          <h3 className="text-sm font-bold text-br-blue mb-3 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-br-green" /> Tendência — últimos 14 dias
          </h3>
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={data.trend}>
              <defs>
                <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#009739" stopOpacity={0.5} />
                  <stop offset="95%" stopColor="#009739" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tickFormatter={formatDateBR} tick={{ fontSize: 11 }} stroke="#64748b" />
              <YAxis tick={{ fontSize: 11 }} stroke="#64748b" />
              <Tooltip formatter={(v: any) => formatBRL(v)} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0' }} />
              <Area type="monotone" dataKey="total" stroke="#009739" strokeWidth={2.5} fill="url(#colorTotal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="rounded-lg border border-border p-4">
          <h3 className="text-sm font-bold text-br-blue mb-3">Por pagamento</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={data.salesByPayment} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} innerRadius={45} paddingAngle={3}>
                {data.salesByPayment.map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip formatter={(v: any) => formatBRL(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {data.lowStockProducts && data.lowStockProducts.length > 0 && (
        <div className="rounded-lg border border-br-yellow/40 p-4">
          <h3 className="text-sm font-bold text-br-blue mb-3 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-br-yellow-dark" /> Alerta de estoque baixo
          </h3>
          <div className="space-y-2">
            {data.lowStockProducts.slice(0, 5).map((p: any) => (
              <div key={p.id} className="flex items-center gap-3 p-2 rounded-lg bg-br-yellow/10 border border-br-yellow/30">
                <div className="flex-1">
                  <div className="font-medium text-sm">{p.name}</div>
                  <div className="text-xs text-muted-foreground">SKU: {p.sku}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-br-yellow-dark">{p.currentStock} un.</div>
                  <div className="text-xs text-muted-foreground">mín: {p.minStock}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function Kpi({ title, value, sub, icon }: { title: string; value: string; sub: string; icon: React.ReactNode }) {
  return (
    <div className="rounded-lg border border-border p-5 card-hover">
      <div className="w-10 h-10 rounded-lg bg-br-green/15 flex items-center justify-center text-br-green mb-3">{icon}</div>
      <p className="text-xs text-muted-foreground uppercase tracking-wider font-medium">{title}</p>
      <p className="text-2xl font-bold text-br-blue">{value}</p>
      <p className="text-xs text-muted-foreground">{sub}</p>
    </div>
  );
}
