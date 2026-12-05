import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../auth/AuthContext';
import { api, getErrorMessage } from '../api/client';

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  async function handleSeed() {
    setSeeding(true);
    try {
      await api.post('/seed');
      alert('Datos iniciales creados! Senha: Dhrico2026!');
    } catch (err) {
      alert('Error: ' + getErrorMessage(err));
    } finally {
      setSeeding(false);
    }
  }

  function quickLogin(mail: string) {
    setEmail(mail);
    setPassword('Dhrico2026!');
  }

  return (
    <div className="h-screen flex overflow-hidden">
      <div className="hidden lg:flex lg:w-1/2 bg-br-gradient relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-20 -right-20 w-96 h-96 rounded-full bg-br-yellow blur-3xl" />
          <div className="absolute bottom-10 left-10 w-72 h-72 rounded-full bg-br-green-light blur-3xl" />
        </div>
        <div className="relative z-10 flex flex-col justify-between p-12 text-white w-full">
          <div className="flex items-center gap-3">
            <img src="/logo-dhrico.png" alt="DHRICO" className="h-14 w-auto rounded-lg bg-white p-1.5 shadow-lg" />
            <div>
              <h1 className="text-2xl font-bold leading-tight">DHRICO SalesPro</h1>
              <p className="text-white/80 text-sm">DHRICO I & E — Brasil</p>
            </div>
          </div>
          <div className="space-y-6">
            <h2 className="text-4xl font-bold leading-tight">
              Gestão de vendas e estoque multiusuário, <span className="text-br-yellow">pensa em cada papel</span>.
            </h2>
            <p className="text-white/85 text-lg">
              Migrado a arquitectura separada: Frontend Vite + Backend NestJS.
            </p>
          </div>
          <div className="flex gap-1 text-white/60 text-xs">
            <span className="w-6 h-2 rounded-l-full bg-br-green" />
            <span className="w-6 h-2 bg-br-yellow" />
            <span className="w-6 h-2 rounded-r-full bg-br-blue" />
            <span className="ml-2">Orgulhosamente brasileiro</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-6 bg-white overflow-y-auto scrollbar-thin">
        <div className="w-full max-w-md space-y-6">
          <div className="lg:hidden text-center">
            <img src="/logo-dhrico.png" alt="DHRICO" className="h-16 w-auto mx-auto mb-3 rounded-lg bg-white p-1.5 shadow-md" />
            <h1 className="text-2xl font-bold text-br-blue">DHRICO SalesPro</h1>
            <p className="text-muted-foreground text-sm">DHRICO I & E — Brasil</p>
          </div>

          <div className="rounded-xl border border-border shadow-xl p-6">
            <h2 className="text-xl font-bold text-br-blue mb-1">Acessar o sistema</h2>
            <p className="text-sm text-muted-foreground mb-4">Entre com suas credenciais</p>

            {error && (
              <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">E-mail</label>
                <input
                  type="email" required value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background"
                  placeholder="seu@email.com.br"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Senha</label>
                <input
                  type="password" required value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full h-10 px-3 rounded-md border border-input bg-background"
                  placeholder="••••••••"
                />
              </div>
              <button
                type="submit" disabled={loading}
                className="w-full h-10 rounded-md bg-br-green hover:bg-br-green-dark text-white font-semibold disabled:opacity-50"
              >
                {loading ? 'Entrando...' : 'Entrar'}
              </button>
              <button
                type="button" onClick={handleSeed} disabled={seeding}
                className="w-full h-10 rounded-md border border-br-blue/30 text-br-blue hover:bg-br-blue/5 disabled:opacity-50"
              >
                {seeding ? 'Criando dados...' : 'Criar dados iniciais (demo)'}
              </button>
            </form>
          </div>

          <div className="rounded-xl border border-dashed border-border p-4">
            <div className="text-sm font-medium text-br-blue mb-1">Contas de demonstração</div>
            <div className="text-xs text-muted-foreground mb-2">Senha para todas: Dhrico2026!</div>
            <div className="space-y-1">
              {[
                { role: 'SUPER_ADMIN', email: 'superadmin@dhrico.com.br' },
                { role: 'ADMIN', email: 'admin@dhrico.com.br' },
                { role: 'CONTADOR', email: 'contador@dhrico.com.br' },
                { role: 'VENDEDOR', email: 'vendedor@dhrico.com.br' },
                { role: 'ALMACENISTA', email: 'almacenista@dhrico.com.br' },
              ].map((u) => (
                <button
                  key={u.email} type="button"
                  onClick={() => quickLogin(u.email)}
                  className="w-full flex items-center gap-2 text-xs px-3 py-1.5 rounded-md hover:bg-muted text-left"
                >
                  <span className="font-mono text-muted-foreground">{u.email}</span>
                  <span className="ml-auto text-[10px] px-2 py-0.5 rounded-full border">{u.role}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
