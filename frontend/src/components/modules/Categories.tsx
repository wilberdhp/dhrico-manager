import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';
import { api, getErrorMessage } from '@/api/client';
import { Plus, Pencil, Trash2, FolderTree, Power, PowerOff, AlertCircle } from 'lucide-react';

interface Category {
  id: string; name: string; slug: string; description: string | null;
  parentId: string | null; isActive: boolean; deletedAt: string | null;
  parent?: { id: string; name: string } | null;
  _count?: { products: number; children: number };
}

export function Categories() {
  const { user } = useAuth();
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';
  const [editing, setEditing] = useState<Category | null>(null);
  const [open, setOpen] = useState(false);
  const [showDeleted, setShowDeleted] = useState(false);

  const { data: categories, isLoading } = useQuery<Category[]>({
    queryKey: ['categories', showDeleted],
    queryFn: async () => {
      const res = await api.get('/categories', {
        params: { includeDeleted: 'true', includeInactive: 'true' },
      });
      return res.data;
    },
  });

  const toggleMutation = useMutation({
    mutationFn: async (id: string) => api.patch(`/categories/${id}/toggle`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); },
    onError: (e) => alert(getErrorMessage(e)),
  });

  const softDeleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/categories/${id}`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); },
    onError: (e) => alert(getErrorMessage(e)),
  });

  const hardDeleteMutation = useMutation({
    mutationFn: async (id: string) => api.delete(`/categories/${id}?hard=true`),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['categories'] }); },
    onError: (e) => alert(getErrorMessage(e)),
  });

  const qc = useQueryClient();

  const visible = categories?.filter((c) => showDeleted || !c.deletedAt) || [];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Categorias e subcategorias. Use ativar/desativar para preservar histórico.
        </p>
        <div className="flex gap-2">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={showDeleted} onChange={(e) => setShowDeleted(e.target.checked)} />
            Mostrar eliminadas
          </label>
          <button onClick={() => { setEditing(null); setOpen(true); }} className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium flex items-center gap-2">
            <Plus className="w-4 h-4" /> Nova categoria
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {isLoading ? (
          <div className="col-span-full p-12 text-center text-muted-foreground">Carregando...</div>
        ) : visible.length === 0 ? (
          <div className="col-span-full p-12 text-center text-muted-foreground">
            <FolderTree className="w-10 h-10 mx-auto mb-2 opacity-40" /> Nenhuma categoria encontrada
          </div>
        ) : (
          visible.map((c) => (
            <div key={c.id} className={`rounded-lg border bg-white p-4 ${c.deletedAt ? 'border-destructive/40 opacity-60' : !c.isActive ? 'border-dashed opacity-70' : 'border-border card-hover'}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="w-9 h-9 rounded-lg bg-br-green/15 flex items-center justify-center text-br-green">
                  <FolderTree className="w-4 h-4" />
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-xs px-2 py-0.5 rounded border">{c._count?.products || 0} produtos</span>
                  {/* MEJORA 2: badge Activo/Inactivo/Eliminada */}
                  {c.deletedAt ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-destructive/15 text-destructive">Eliminada</span>
                  ) : c.isActive ? (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-br-green/15 text-br-green">Ativa</span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-muted text-muted-foreground">Inativa</span>
                  )}
                </div>
              </div>
              <h3 className="font-semibold text-br-blue">{c.name}</h3>
              <p className="text-xs text-muted-foreground font-mono mb-1">{c.slug}</p>
              {c.description && <p className="text-xs text-muted-foreground line-clamp-2">{c.description}</p>}
              {c.parent && (
                <div className="mt-2 text-xs text-muted-foreground">↳ {c.parent.name}</div>
              )}

              <div className="mt-3 flex flex-wrap gap-1">
                <button
                  onClick={() => { setEditing(c); setOpen(true); }}
                  className="h-7 px-2 text-xs rounded border border-border flex items-center gap-1 hover:bg-muted"
                >
                  <Pencil className="w-3 h-3" /> Editar
                </button>

                {/* MEJORA 2: botón toggle Ativar/Desativar (solo si no está eliminada) */}
                {!c.deletedAt && (
                  <button
                    onClick={() => toggleMutation.mutate(c.id)}
                    className={`h-7 px-2 text-xs rounded flex items-center gap-1 ${
                      c.isActive ? 'text-br-yellow-dark hover:bg-br-yellow/10' : 'text-br-green hover:bg-br-green/10'
                    }`}
                    title={c.isActive ? 'Desativar' : 'Ativar'}
                  >
                    {c.isActive ? <PowerOff className="w-3 h-3" /> : <Power className="w-3 h-3" />}
                    {c.isActive ? 'Desativar' : 'Ativar'}
                  </button>
                )}

                {/* MEJORA 2: botón Eliminar (soft delete) — solo si no está eliminada */}
                {!c.deletedAt && (
                  <button
                    onClick={() => {
                      if (confirm(`Eliminar (soft delete) "${c.name}"? A categoria não aparecerá mais em listagens, mas os produtos associados mantêm a relação.`)) {
                        softDeleteMutation.mutate(c.id);
                      }
                    }}
                    className="h-7 px-2 text-xs rounded text-destructive hover:bg-destructive/10 flex items-center gap-1"
                  >
                    <Trash2 className="w-3 h-3" /> Eliminar
                  </button>
                )}

                {/* Hard delete — solo Super Admin, solo si está eliminada o no tiene asociados */}
                {isSuperAdmin && c.deletedAt && (
                  <button
                    onClick={() => {
                      if (confirm(`EXCLUIR DEFINITIVAMENTE "${c.name}"?\n\nEsta ação é irreversível.`)) {
                        hardDeleteMutation.mutate(c.id);
                      }
                    }}
                    className="h-7 px-2 text-xs rounded text-white bg-destructive hover:bg-destructive/90 flex items-center gap-1"
                  >
                    <AlertCircle className="w-3 h-3" /> Excluir definitivamente
                  </button>
                )}
              </div>

              {c.deletedAt && (
                <p className="mt-2 text-[10px] text-destructive">
                  Eliminada em {new Date(c.deletedAt).toLocaleString('pt-BR')}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {open && (
        <CategoryDialog
          category={editing}
          categories={categories || []}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

function CategoryDialog({ category, categories, onClose }: { category: Category | null; categories: Category[]; onClose: () => void }) {
  const qc = useQueryClient();
  const isEdit = !!category;
  const [form, setForm] = useState({
    name: category?.name || '',
    slug: category?.slug || '',
    description: category?.description || '',
    parentId: category?.parentId || '',
    isActive: category?.isActive ?? true,
  });

  const mutation = useMutation({
    mutationFn: async () => {
      const payload = { ...form, parentId: form.parentId || null };
      if (isEdit) {
        await api.put(`/categories/${category!.id}`, payload);
      } else {
        await api.post('/categories', payload);
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['categories'] });
      qc.invalidateQueries({ queryKey: ['categories-for-selectors'] });
      onClose();
    },
    onError: (e) => alert(getErrorMessage(e)),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-bold text-br-blue">{isEdit ? 'Editar categoria' : 'Nova categoria'}</h2>
          <button onClick={onClose}>✕</button>
        </div>
        <div className="p-6 space-y-3">
          <div>
            <label className="block text-sm font-medium mb-1">Nome *</label>
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Slug (vazio para auto-gerar)</label>
            <input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background" placeholder="auto-gerado" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Categoria pai</label>
            <select value={form.parentId || 'none'} onChange={(e) => setForm({ ...form, parentId: e.target.value === 'none' ? '' : e.target.value })}
              className="w-full h-10 px-3 rounded-md border border-input bg-background">
              <option value="none">Categoria raiz</option>
              {categories.filter((c) => c.id !== category?.id && !c.deletedAt).map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Descrição</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={2} className="w-full p-3 rounded-md border border-input bg-background" />
          </div>
          {isEdit && (
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
              Ativa
            </label>
          )}
        </div>
        <div className="p-6 border-t border-border flex justify-end gap-2">
          <button onClick={onClose} className="h-10 px-4 rounded-md border border-border">Cancelar</button>
          <button onClick={() => mutation.mutate()} disabled={mutation.isPending || !form.name}
            className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium disabled:opacity-50">
            {mutation.isPending ? 'Salvando...' : isEdit ? 'Salvar' : 'Criar'}
          </button>
        </div>
      </div>
    </div>
  );
}
