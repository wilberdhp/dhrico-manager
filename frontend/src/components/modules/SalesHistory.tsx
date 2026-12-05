import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';
import { api, getErrorMessage } from '@/api/client';
import { Search, Eye, Ban, ReceiptText, CheckCircle2, XCircle, Printer } from 'lucide-react';

interface Sale {
  id: string; invoiceNumber: string;
  customer: { id: string; name: string; docNumber: string | null } | null;
  seller: { id: string; name: string; email: string };
  subtotal: number; discountAmount: number; taxAmount: number; total: number;
  paymentMethod: string; status: string; cancelReason: string | null; createdAt: string;
  items: { id: string; productName: string; sku: string; quantity: number; unitPrice: number; totalPrice: number }[];
}

const PAYMENT_LABELS: Record<string, string> = {
  EFECTIVO: 'Dinheiro', TARJETA: 'Cartão', TRANSFERENCIA: 'Transferência', MIXTO: 'Misto',
};

export function SalesHistory() {
  const { user } = useAuth();
  const role = user?.role;
  const canCancel = ['SUPER_ADMIN', 'ADMIN'].includes(role || '');
  const navigate = useNavigate();
  const branchId = (window as any).__activeBranchId || '';

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewing, setViewing] = useState<Sale | null>(null);
  const [cancelling, setCancelling] = useState<Sale | null>(null);

  const { data: sales, isLoading } = useQuery<Sale[]>({
    queryKey: ['sales', search, statusFilter, branchId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (search) params.set('search', search);
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (branchId) params.set('branchId', branchId);
      return (await api.get('/sales', { params })).data;
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <input
            placeholder="Buscar por número de factura..."
            className="w-full h-10 pl-9 pr-3 rounded-md border border-input bg-background"
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="h-10 px-3 rounded-md border border-input bg-background text-sm">
          <option value="all">Todos los estados</option>
          <option value="COMPLETADA">Completadas</option>
          <option value="ANULADA">Anuladas</option>
        </select>
      </div>

      <div className="rounded-lg border border-border overflow-hidden">
        {isLoading ? (
          <div className="p-6 text-center text-sm text-muted-foreground">Carregando...</div>
        ) : !sales || sales.length === 0 ? (
          <div className="p-12 text-center text-muted-foreground">
            <ReceiptText className="w-10 h-10 mx-auto mb-2 opacity-40" /> Nenhuma venda encontrada
          </div>
        ) : (
          <div className="overflow-x-auto scrollbar-thin">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-3 font-medium">Factura</th>
                  <th className="text-left p-3 font-medium">Cliente</th>
                  {role !== 'VENDEDOR' && <th className="text-left p-3 font-medium">Vendedor</th>}
                  <th className="text-right p-3 font-medium">Total</th>
                  <th className="text-left p-3 font-medium">Estado</th>
                  <th className="text-left p-3 font-medium">Fecha</th>
                  <th className="text-right p-3 font-medium">Ações</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((s) => (
                  <tr key={s.id} className={s.status === 'ANULADA' ? 'opacity-50' : ''}>
                    <td className="p-3 font-mono text-xs font-semibold">{s.invoiceNumber}</td>
                    <td className="p-3">{s.customer?.name || 'Consumidor final'}</td>
                    {role !== 'VENDEDOR' && <td className="p-3 text-xs">{s.seller.name}</td>}
                    <td className="p-3 text-right font-bold text-br-green">R$ {s.total.toFixed(2)}</td>
                    <td className="p-3">
                      {s.status === 'COMPLETADA' ? (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-br-green/15 text-br-green">
                          <CheckCircle2 className="w-3 h-3 inline mr-1" /> Completada
                        </span>
                      ) : (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-destructive/15 text-destructive">
                          <XCircle className="w-3 h-3 inline mr-1" /> Anulada
                        </span>
                      )}
                    </td>
                    <td className="p-3 text-xs text-muted-foreground">{new Date(s.createdAt).toLocaleString('pt-BR')}</td>
                    <td className="p-3 text-right">
                      <button onClick={() => setViewing(s)} className="p-1.5 hover:bg-muted rounded">
                        <Eye className="w-4 h-4" />
                      </button>
                      {canCancel && s.status === 'COMPLETADA' && (
                        <button onClick={() => setCancelling(s)} className="p-1.5 hover:bg-muted rounded text-destructive">
                          <Ban className="w-4 h-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {viewing && (
        <SaleDetailDialog
          sale={viewing}
          onClose={() => setViewing(null)}
          onPrint={() => {
            // MEJORA 4: navega a la ruta de factura limpia para impresión
            navigate(`/factura/${viewing.id}`);
          }}
        />
      )}

      {cancelling && <CancelSaleDialog sale={cancelling} onClose={() => setCancelling(null)} />}
    </div>
  );
}

function SaleDetailDialog({ sale, onClose, onPrint }: { sale: Sale; onClose: () => void; onPrint: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto scrollbar-thin">
        <div className="p-6 border-b border-border flex items-center justify-between">
          <h2 className="text-lg font-bold text-br-blue flex items-center gap-2">
            <ReceiptText className="w-5 h-5" /> Venta {sale.invoiceNumber}
          </h2>
          <button onClick={onClose}>✕</button>
        </div>

        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><span className="text-muted-foreground">Cliente:</span> <strong>{sale.customer?.name || 'Consumidor final'}</strong></div>
            <div><span className="text-muted-foreground">Vendedor:</span> <strong>{sale.seller.name}</strong></div>
            <div><span className="text-muted-foreground">Data:</span> {new Date(sale.createdAt).toLocaleString('pt-BR')}</div>
            <div><span className="text-muted-foreground">Pagamento:</span> {PAYMENT_LABELS[sale.paymentMethod]}</div>
          </div>

          <div className="rounded-lg border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr>
                  <th className="text-left p-2">Produto</th>
                  <th className="text-center p-2">Qtd</th>
                  <th className="text-right p-2">Preço</th>
                  <th className="text-right p-2">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {sale.items.map((it) => (
                  <tr key={it.id} className="border-t border-border">
                    <td className="p-2 font-medium">{it.productName}</td>
                    <td className="p-2 text-center">{it.quantity}</td>
                    <td className="p-2 text-right">R$ {it.unitPrice.toFixed(2)}</td>
                    <td className="p-2 text-right font-semibold">R$ {it.totalPrice.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Subtotal</span><span>R$ {sale.subtotal.toFixed(2)}</span></div>
            {sale.discountAmount > 0 && <div className="flex justify-between text-br-yellow-dark"><span>Desconto</span><span>- R$ {sale.discountAmount.toFixed(2)}</span></div>}
            {sale.taxAmount > 0 && <div className="flex justify-between text-muted-foreground"><span>Imposto</span><span>+ R$ {sale.taxAmount.toFixed(2)}</span></div>}
            <div className="flex justify-between font-bold text-base text-br-blue pt-1 border-t"><span>Total</span><span>R$ {sale.total.toFixed(2)}</span></div>
          </div>

          {sale.status === 'ANULADA' && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/30 p-3 text-sm">
              <div className="font-semibold text-destructive">Venda anulada</div>
              <div className="text-xs text-muted-foreground mt-1">Motivo: {sale.cancelReason}</div>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-border flex justify-end gap-2">
          <button onClick={onClose} className="h-10 px-4 rounded-md border border-border">Fechar</button>
          {/* MEJORA 4: botón destacado "Imprimir factura" con icono de impresora */}
          <button
            onClick={onPrint}
            className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-semibold flex items-center gap-2"
          >
            <Printer className="w-4 h-4" /> Imprimir factura
          </button>
        </div>
      </div>
    </div>
  );
}

function CancelSaleDialog({ sale, onClose }: { sale: Sale; onClose: () => void }) {
  const qc = useQueryClient();
  const [reason, setReason] = useState('');
  const mutation = useMutation({
    mutationFn: async () => api.patch('/sales/cancel', { saleId: sale.id, reason }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['sales'] });
      onClose();
    },
    onError: (e) => alert(getErrorMessage(e)),
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
        <div className="p-6 border-b border-border">
          <h2 className="text-lg font-bold text-destructive flex items-center gap-2">
            <Ban className="w-5 h-5" /> Anular venta {sale.invoiceNumber}
          </h2>
        </div>
        <div className="p-6 space-y-3">
          <div className="rounded-lg bg-muted/40 p-3 text-sm">
            <div>Total: <strong>R$ {sale.total.toFixed(2)}</strong></div>
            <div>Itens: {sale.items.length}</div>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Motivo *</label>
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} rows={3}
              className="w-full p-3 rounded-md border border-input bg-background"
              placeholder="Ex.: Erro de registro, devolução do cliente..." />
          </div>
        </div>
        <div className="p-6 border-t border-border flex justify-end gap-2">
          <button onClick={onClose} className="h-10 px-4 rounded-md border border-border">Cancelar</button>
          <button onClick={() => mutation.mutate()} disabled={!reason || mutation.isPending}
            className="h-10 px-4 rounded-md bg-destructive text-white font-medium disabled:opacity-50">
            {mutation.isPending ? 'Anulando...' : 'Confirmar anulación'}
          </button>
        </div>
      </div>
    </div>
  );
}
