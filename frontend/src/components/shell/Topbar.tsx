import { useQuery } from '@tanstack/react-query';
import { Menu, Store, Bell } from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { ROLE_LABELS } from '@/lib/modules';
import { api } from '@/api/client';
import { useState } from 'react';

export function Topbar() {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const { data: branches } = useQuery({
    queryKey: ['branches'],
    queryFn: async () => (await api.get('/branches')).data,
    enabled: user?.role === 'SUPER_ADMIN' || user?.role === 'ADMIN',
  });

  const [activeBranchId, setActiveBranchId] = useState<string>(
    () => localStorage.getItem('dhrico-active-branch') || 'all'
  );

  function changeBranch(v: string) {
    setActiveBranchId(v);
    localStorage.setItem('dhrico-active-branch', v);
    window.location.reload();
  }

  if (!user) return null;
  const canSwitch = user.role === 'SUPER_ADMIN' || user.role === 'ADMIN';
  const initials = user.name.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase();

  // Exponer activeBranchId globalmente para que los módulos lo usen
  (window as any).__activeBranchId = activeBranchId === 'all' ? null : activeBranchId;

  return (
    <header className="shrink-0 z-30 bg-background/95 backdrop-blur border-b border-border">
      <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
        <button className="lg:hidden" onClick={() => setSidebarOpen(!sidebarOpen)}>
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-bold text-br-blue truncate">DHRICO SalesPro</h1>
            <span className="hidden sm:inline-flex text-xs px-2 py-0.5 rounded-full border border-br-green/30 text-br-green bg-br-green/5">
              {ROLE_LABELS[user.role]}
            </span>
          </div>
          <p className="text-xs text-muted-foreground truncate hidden sm:block">Sistema de gestão</p>
        </div>

        {canSwitch && (
          <div className="hidden sm:flex items-center gap-2">
            <Store className="w-4 h-4 text-br-green" />
            <select
              value={activeBranchId}
              onChange={(e) => changeBranch(e.target.value)}
              className="h-9 text-xs px-2 rounded-md border border-input bg-background"
            >
              <option value="all">🏨 Todas as sucursais</option>
              {branches?.map((b: any) => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          </div>
        )}

        <button className="relative p-2 rounded-md hover:bg-muted">
          <Bell className="w-4 h-4" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-br-yellow rounded-full" />
        </button>

        <div className="hidden sm:flex items-center gap-2 pl-2 ml-1 border-l border-border">
          <div className="w-9 h-9 rounded-full bg-br-gradient-warm flex items-center justify-center text-br-blue font-bold text-sm">
            {initials}
          </div>
          <div className="hidden md:block">
            <div className="text-sm font-semibold leading-tight">{user.name}</div>
            <div className="text-xs text-muted-foreground leading-tight truncate max-w-[180px]">{user.email}</div>
          </div>
        </div>
      </div>
    </header>
  );
}
