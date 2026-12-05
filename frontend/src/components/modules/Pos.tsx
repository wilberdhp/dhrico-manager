import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from '@/auth/AuthContext';
import { api, getErrorMessage } from '@/api/client';
import { Search, ShoppingCart, Trash2, Plus, Minus, Receipt, CreditCard, Banknote, ArrowLeftRight } from 'lucide-react';

interface Product { id: string; sku: string; barcode: string | null; name: string; salePrice: number; currentStock: number }
interface CartItem { productId: string; sku: string; name: string; unitPrice: number; quantity: number; stock: number }
interface Customer { id: string; name: string }

export function Pos() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const branchId = (window as any).__activeBranchId || '';

  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [discountPct, setDiscountPct] = useState(0);
  const [taxPct, setTaxPct] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'EFECTIVO' | 'TARJETA' | 'TRANSFERENCIA' | 'MIXTO'>('EFECTIVO');
  const [notes, setNotes] = useState('');

  const { data: products } = useQuery<Product[]>({
    queryKey: ['products-pos', search, branchId],
    queryFn: async () => {
      const params = new URLSearchParams({ search, limit: '50' });
      if (branchId) params.set('branchId', branchId);
      return (await api.get('/products', { params })).data;
    },
  });

  const { data: customers } = useQuery<Customer[]>({
    queryKey: ['customers-pos', branchId],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (branchId) params.set('branchId', branchId);
      return (await api.get('/customers', { params })).data;
    },
  });

  function addToCart(p: Product) {
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === p.id);
      if (existing) {
        return prev.map((i) => i.productId === p.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { productId: p.id, sku: p.sku, name: p.name, unitPrice: p.salePrice, quantity: 1, stock: p.currentStock }];
    });
  }

  function updateQty(id: string, delta: number) {
    setCart((prev) => prev.map((i) => i.productId === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i).filter((i) => i.quantity > 0));
  }

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
    const discountAmount = subtotal * (discountPct / 100);
    const taxedBase = subtotal - discountAmount;
    const taxAmount = taxedBase * (taxPct / 100);
    return {
      subtotal: Math.round(subtotal * 100) / 100,
      discountAmount: Math.round(discountAmount * 100) / 100,
      taxAmount: Math.round(taxAmount * 100) / 100,
      total: Math.round((taxedBase + taxAmount) * 100) / 100,
    };
  }, [cart, discountPct, taxPct]);

  const saleMutation = useMutation({
    mutationFn: async () => {
      const res = await api.post('/sales', {
        customerId: customerId || null,
        items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity, unitPrice: i.unitPrice, discountPct: 0 })),
        discountPct, taxPct, paymentMethod, notes,
        branchId: branchId || user?.branchId || null,
      });
      return res.data;
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['products'] });
      // MEJORA 3: tras completar la venta, redirige a la ruta de factura limpia
      navigate(`/factura/${data.id}`);
    },
    onError: (e) => alert(getErrorMessage(e)),
  });

  function checkout() {
    if (cart.length === 0) { alert('Carrinho vazio'); return; }
    saleMutation.mutate();
  }

  const role = user?.role;

  return (
    <div className="grid lg:grid-cols-3 gap-4 h-full min-h-0">
      <div className="lg:col-span-2 flex flex-col gap-3 min-h-0">
        <div className="relative shrink-0">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <input
            placeholder="Buscar produto por SKU, código de barras ou nome..."
            className="w-full h-12 pl-10 pr-3 rounded-md border border-input bg-background text-base"
            value={search} onChange={(e) => setSearch(e.target.value)} autoFocus
          />
        </div>

        <div className="flex-1 min-h-0 rounded-lg border border-border overflow-hidden">
          <div className="h-full overflow-y-auto scrollbar-thin p-3">
            {!products || products.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">Nenhum produto encontrado.</div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {products.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => addToCart(p)}
                    disabled={p.currentStock <= 0}
                    className="text-left p-3 rounded-xl border border-border bg-white hover:border-br-green hover:shadow-md transition-all disabled:opacity-50"
                  >
                    <div className="font-mono text-[10px] mb-1">{p.sku}</div>
                    <div className="font-medium text-sm leading-tight line-clamp-2 mb-2 min-h-[2.5rem]">{p.name}</div>
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-br-green">R$ {p.salePrice.toFixed(2)}</span>
                      <Plus className="w-3 h-3 text-br-green" />
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col min-h-0">
        <div className="flex-1 flex flex-col min-h-0 rounded-lg border border-border bg-white">
          <div className="p-3 border-b flex items-center justify-between">
            <h3 className="text-sm font-bold text-br-blue flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" /> Carrinho
              <span className="px-2 py-0.5 rounded-full bg-muted text-xs">{cart.length}</span>
            </h3>
            {cart.length > 0 && (
              <button onClick={() => setCart([])} className="text-xs text-destructive">Limpar</button>
            )}
          </div>

          <div className="flex-1 min-h-0 overflow-y-auto scrollbar-thin p-3">
            {cart.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                <ShoppingCart className="w-8 h-8 mx-auto mb-2 opacity-30" /> Adicione produtos ao carrinho
              </div>
            ) : (
              <div className="space-y-2">
                {cart.map((item) => (
                  <div key={item.productId} className="p-2.5 rounded-lg bg-muted/40 border border-border">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <div className="font-medium text-sm leading-tight line-clamp-2 flex-1">{item.name}</div>
                      <button onClick={() => updateQty(item.productId, -item.quantity)} className="text-destructive">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1">
                        <button onClick={() => updateQty(item.productId, -1)} className="w-6 h-6 rounded border border-border flex items-center justify-center">
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-10 text-center text-xs font-bold">{item.quantity}</span>
                        <button onClick={() => updateQty(item.productId, 1)} className="w-6 h-6 rounded border border-border flex items-center justify-center">
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-muted-foreground">R$ {item.unitPrice.toFixed(2)} × {item.quantity}</div>
                        <div className="font-bold text-sm text-br-blue">R$ {(item.unitPrice * item.quantity).toFixed(2)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cart.length > 0 && (
            <div className="border-t p-3 space-y-3 bg-white">
              <div>
                <label className="text-xs">Cliente</label>
                <select value={customerId || 'none'} onChange={(e) => setCustomerId(e.target.value === 'none' ? '' : e.target.value)}
                  className="w-full h-9 text-sm rounded border border-input bg-background">
                  <option value="none">Consumidor final</option>
                  {customers?.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs">Forma de pagamento</label>
                <div className="grid grid-cols-3 gap-1">
                  {[
                    { v: 'EFECTIVO', l: 'Dinheiro', icon: <Banknote className="w-3.5 h-3.5" /> },
                    { v: 'TARJETA', l: 'Cartão', icon: <CreditCard className="w-3.5 h-3.5" /> },
                    { v: 'TRANSFERENCIA', l: 'Transf.', icon: <ArrowLeftRight className="w-3.5 h-3.5" /> },
                  ].map((p) => (
                    <button key={p.v} onClick={() => setPaymentMethod(p.v as any)}
                      className={`h-9 text-xs rounded border flex items-center justify-center gap-1 ${paymentMethod === p.v ? 'bg-br-green text-white border-br-green' : 'border-input'}`}>
                      {p.icon}<span>{p.l}</span>
                    </button>
                  ))}
                </div>
              </div>

              {role !== 'VENDEDOR' && (
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-xs">Desconto global %</label>
                    <input type="number" min="0" max="100" value={discountPct}
                      onChange={(e) => setDiscountPct(Math.max(0, Math.min(100, parseFloat(e.target.value) || 0)))}
                      className="w-full h-9 text-sm rounded border border-input bg-background" />
                  </div>
                  <div>
                    <label className="text-xs">Imposto %</label>
                    <input type="number" min="0" value={taxPct}
                      onChange={(e) => setTaxPct(Math.max(0, parseFloat(e.target.value) || 0))}
                      className="w-full h-9 text-sm rounded border border-input bg-background" />
                  </div>
                </div>
              )}

              <div className="space-y-1 text-sm border-t pt-2">
                <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>R$ {totals.subtotal.toFixed(2)}</span></div>
                {totals.discountAmount > 0 && <div className="flex justify-between text-br-yellow-dark"><span>Desconto ({discountPct}%)</span><span>- R$ {totals.discountAmount.toFixed(2)}</span></div>}
                {totals.taxAmount > 0 && <div className="flex justify-between text-muted-foreground"><span>Imposto ({taxPct}%)</span><span>+ R$ {totals.taxAmount.toFixed(2)}</span></div>}
                <div className="flex justify-between font-bold text-base text-br-blue pt-1"><span>Total</span><span>R$ {totals.total.toFixed(2)}</span></div>
              </div>

              <button onClick={checkout} disabled={saleMutation.isPending}
                className="w-full h-11 rounded-md bg-br-green hover:bg-br-green-dark text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50">
                <Receipt className="w-4 h-4" />
                {saleMutation.isPending ? 'Registrando...' : 'Finalizar venda'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
