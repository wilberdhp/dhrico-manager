import { formatBRL } from '@/lib/utils';

export interface InvoiceData {
  invoiceNumber: string;
  createdAt: string;
  customer?: { name: string; docNumber?: string | null; address?: string | null; email?: string | null; phone?: string | null } | null;
  seller: { name: string };
  branch?: { name: string; address?: string | null; phone?: string | null } | null;
  items: { productName: string; sku: string; quantity: number; unitPrice: number; discountPct?: number; totalPrice: number }[];
  subtotal: number;
  discountPct?: number;
  discountAmount: number;
  taxPct?: number;
  taxAmount: number;
  total: number;
  paymentMethod: string;
  notes?: string | null;
  status: string;
  cancelReason?: string | null;
  settings?: { companyName?: string; legalName?: string; taxId?: string; currencySymbol?: string };
}

const PAYMENT_LABELS: Record<string, string> = {
  EFECTIVO: 'Dinheiro',
  TARJETA: 'Cartão',
  TRANSFERENCIA: 'Transferência',
  MIXTO: 'Misto',
};

/**
 * MEJORA 3: Componente de factura que renderiza una hoja A4 completa.
 * - Ancho fijo 210mm, márgenes 20mm, fondo blanco.
 * - Sombra suave en pantalla (se oculta en @media print).
 * - Incluye datos fiscales, logotipo, número, fecha, cliente, líneas, totales.
 * - NO incluye botones — los botones flotantes se manejan en la página contenedora.
 */
export function InvoicePrint({ data }: { data: InvoiceData }) {
  const s = data.settings || {};
  const company = s.companyName || 'DHRICO I & E';
  const legal = s.legalName || '';
  const taxId = s.taxId || '';
  const symbol = s.currencySymbol || 'R$';
  const cancelled = data.status === 'ANULADA';

  return (
    <div id="invoice-print" className="invoice-sheet">
      {/* HEADER */}
      <div className="flex justify-between items-start border-b-[3px] border-br-green pb-3 mb-1">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 rounded-lg bg-white border border-border p-1 flex items-center justify-center">
            <img src="/logo-dhrico.png" alt="DHRICO" className="max-w-full max-h-full object-contain" />
          </div>
          <div>
            <div className="text-xl font-bold text-br-blue leading-tight">{company}</div>
            <div className="text-[11px] text-br-green font-semibold tracking-wide">SALESPRO</div>
            {legal && <div className="text-[10px] text-muted-foreground mt-1">{legal}</div>}
            {taxId && <div className="text-[10px] text-muted-foreground">CNPJ: {taxId}</div>}
            {data.branch?.address && <div className="text-[10px] text-muted-foreground">{data.branch.address}</div>}
            {data.branch?.phone && <div className="text-[10px] text-muted-foreground">Tel: {data.branch.phone}</div>}
          </div>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-br-green tracking-wide">FATURA</div>
          <div className="text-sm text-br-blue font-semibold mt-1">Nº {data.invoiceNumber}</div>
          <div className="text-xs text-muted-foreground mt-0.5">{new Date(data.createdAt).toLocaleString('pt-BR')}</div>
        </div>
      </div>

      {/* Bandera brasileña como barra */}
      <div className="flex h-1 mb-4 rounded overflow-hidden">
        <div className="flex-1 bg-br-green" />
        <div className="flex-1 bg-br-yellow" />
        <div className="flex-1 bg-br-blue" />
      </div>

      {/* Banner de anulación */}
      {cancelled && (
        <div className="mb-4 p-3 rounded bg-destructive/10 border border-destructive/30 text-destructive font-semibold text-sm">
          ⚠ FATURA ANULADA{data.cancelReason ? ` — Motivo: ${data.cancelReason}` : ''}
        </div>
      )}

      {/* Parties: cliente y vendedor */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-muted/40 border-l-4 border-br-green p-3 rounded">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">CLIENTE</div>
          <div className="font-bold text-br-blue text-sm mb-1">{data.customer?.name || 'Consumidor final'}</div>
          <div className="text-xs text-muted-foreground">
            {data.customer?.docNumber && <div>Documento: {data.customer.docNumber}</div>}
            {data.customer?.address && <div>Endereço: {data.customer.address}</div>}
            {data.customer?.phone && <div>Telefone: {data.customer.phone}</div>}
            {!data.customer?.docNumber && !data.customer?.address && !data.customer?.phone && '—'}
          </div>
        </div>
        <div className="bg-muted/40 border-l-4 border-br-green p-3 rounded">
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold mb-1">ATENDIMENTO</div>
          <div className="font-bold text-br-blue text-sm mb-1">{data.seller.name}</div>
          <div className="text-xs text-muted-foreground">
            <div>Vendedor responsável</div>
            <div>Pagamento: {PAYMENT_LABELS[data.paymentMethod] || data.paymentMethod}</div>
            {data.branch?.name && <div>Sucursal: {data.branch.name}</div>}
          </div>
        </div>
      </div>

      {/* Tabla de items */}
      <table className="w-full mb-4 text-xs">
        <thead>
          <tr className="bg-br-blue text-white">
            <th className="text-left p-2 text-[10px] uppercase">Produto</th>
            <th className="text-center p-2 text-[10px] uppercase">Qtd</th>
            <th className="text-right p-2 text-[10px] uppercase">Preço unit.</th>
            <th className="text-center p-2 text-[10px] uppercase">Desc.</th>
            <th className="text-right p-2 text-[10px] uppercase">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          {data.items.map((it, i) => (
            <tr key={i} className={i % 2 === 1 ? 'bg-muted/30' : ''}>
              <td className="p-2">
                <div className="font-semibold text-br-blue">{it.productName}</div>
                <div className="text-[10px] text-muted-foreground font-mono">SKU: {it.sku}</div>
              </td>
              <td className="p-2 text-center">{it.quantity}</td>
              <td className="p-2 text-right">{formatBRL(it.unitPrice, symbol)}</td>
              <td className="p-2 text-center">{it.discountPct || 0}%</td>
              <td className="p-2 text-right font-bold">{formatBRL(it.totalPrice, symbol)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totales */}
      <div className="flex justify-end mb-4">
        <div className="w-1/2 space-y-1 text-sm">
          <div className="flex justify-between text-muted-foreground">
            <span>Subtotal</span><span>{formatBRL(data.subtotal, symbol)}</span>
          </div>
          {data.discountAmount > 0 && (
            <div className="flex justify-between text-br-yellow-dark">
              <span>Desconto{data.discountPct ? ` (${data.discountPct}%)` : ''}</span>
              <span>− {formatBRL(data.discountAmount, symbol)}</span>
            </div>
          )}
          {data.taxAmount > 0 && (
            <div className="flex justify-between text-muted-foreground">
              <span>Imposto{data.taxPct ? ` (${data.taxPct}%)` : ''}</span>
              <span>+ {formatBRL(data.taxAmount, symbol)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-base text-br-blue pt-2 border-t-2 border-br-green">
            <span>TOTAL</span><span>{formatBRL(data.total, symbol)}</span>
          </div>
        </div>
      </div>

      {/* Notas */}
      {data.notes && (
        <div className="bg-br-yellow/10 border border-br-yellow p-3 rounded mb-4 text-xs">
          <div className="font-semibold text-br-blue mb-1">Observações:</div>
          <div className="text-muted-foreground">{data.notes}</div>
        </div>
      )}

      {/* Footer */}
      <div className="mt-8 pt-4 border-t border-border text-center">
        <div className="text-br-green font-semibold text-sm mb-1">Obrigado pela preferência! 🇧🇷</div>
        <div className="text-[10px] text-muted-foreground">
          Esta fatura foi gerada eletronicamente por DHRICO SalesPro.
        </div>
        <div className="text-[10px] text-muted-foreground mt-1">
          {company} • CNPJ: {taxId || '—'} • {data.branch?.name || '—'}
        </div>
      </div>
    </div>
  );
}
