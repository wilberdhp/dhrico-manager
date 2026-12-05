import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, ShoppingCart, ReceiptText, Package, FolderTree,
  ArrowLeftRight, Users, UserCog, Settings, ShieldCheck, LogOut, Store,
} from 'lucide-react';
import { useAuth } from '@/auth/AuthContext';
import { visibleModules, ROLE_LABELS, ROLE_COLORS } from '@/lib/modules';

const ICON_MAP: Record<string, any> = {
  LayoutDashboard, ShoppingCart, ReceiptText, Package, FolderTree,
  ArrowLeftRight, Users, UserCog, Settings, ShieldCheck,
};

export function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  if (!user) return null;
  const modules = visibleModules(user.role);

  const content = (
    <div className="flex flex-col h-full text-white">
      <div className="p-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <img src="/logo-dhrico-mark.png" alt="DHRICO" className="w-11 h-11 rounded-xl bg-white p-1 shadow-md object-contain" />
          <div>
            <div className="font-bold text-base leading-tight">DHRICO</div>
            <div className="text-[11px] text-br-yellow font-semibold tracking-wide">SALESPRO</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto sidebar-scroll">
        {modules.map((m) => {
          const Icon = ICON_MAP[m.icon] || LayoutDashboard;
          const path = m.key === 'sales-history' ? '/sales' : `/${m.key}`;
          const isActive = location.pathname === path;
          return (
            <button
              key={m.key}
              onClick={() => { navigate(path); setOpen(false); }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all ${
                isActive ? 'bg-br-yellow text-br-blue font-semibold shadow-sm' : 'text-white/80 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-br-blue' : 'text-br-yellow/90'}`} />
              <span className="flex-1 text-left truncate">{m.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-white/10 space-y-2">
        <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-white/5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-white/50">Papel</div>
            <div className="text-xs font-semibold truncate">{ROLE_LABELS[user.role]}</div>
          </div>
          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${ROLE_COLORS[user.role]}`}>
            Nv {user.role === 'SUPER_ADMIN' ? 1 : user.role === 'ADMIN' ? 2 : 4}
          </span>
        </div>
        <button
          onClick={() => { logout(); navigate('/login'); }}
          className="w-full flex items-center justify-start px-3 py-2 rounded-md text-white/80 hover:text-white hover:bg-white/10 border border-white/10 text-sm"
        >
          <LogOut className="w-4 h-4 mr-2" /> Sair
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:flex w-64 shrink-0 h-screen bg-br-blue overflow-hidden sticky top-0">
        {content}
      </aside>
      {open && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="w-72 bg-br-blue h-screen overflow-hidden">{content}</div>
          <div className="flex-1 bg-black/50" onClick={() => setOpen(false)} />
        </div>
      )}
    </>
  );
}
