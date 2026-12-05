import { useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Printer, FileDown, ArrowLeft } from 'lucide-react';
import { api, getErrorMessage } from '@/api/client';
import { InvoicePrint, InvoiceData } from '@/components/InvoicePrint';

/**
 * MEJORA 3: Página de factura con layout limpio.
 * - Muestra exclusivamente el componente InvoicePrint.
 * - Dos botones flotantes: Imprimir y Descargar PDF.
 * - Enlace pequeño "← Volver al POS" fuera del área de la hoja.
 * - Si la ruta es /factura/:id/print, fuerza impresión al cargar.
 * - NO hay menú, sidebar, ni otros botones.
 */
export function InvoicePage({ autoPrint }: { autoPrint?: boolean }) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const printedRef = useRef(false);

  const { data: sale, isLoading, error } = useQuery<any>({
    queryKey: ['sale', id],
    queryFn: async () => {
      const token = localStorage.getItem('dhrico-token');
      const res = await fetch(`${import.meta.env.VITE_API_URL || '/api'}/sales/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Falha ao carregar venda');
      return res.json();
    },
    enabled: !!id,
  });

  const { data: settings } = useQuery<any>({
    queryKey: ['settings'],
    queryFn: async () => (await api.get('/settings')).data,
  });

  // Auto-print al cargar si la ruta es /print
  useEffect(() => {
    if (autoPrint && sale && !printedRef.current) {
      printedRef.current = true;
      setTimeout(() => window.print(), 500);
    }
  }, [autoPrint, sale]);

  async function handlePrint() {
    window.print();
  }

  async function handleDownloadPDF() {
    // El backend no tiene endpoint PDF en esta fase; usa el diálogo de impresión del navegador
    // con opción "Salvar como PDF". En una fase posterior se puede integrar @react-pdf/renderer.
    alert('Para baixar como PDF, use o diálogo de impressão e selecione "Salvar como PDF" como destino.');
    window.print();
  }

  if (isLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-muted-foreground">Carregando fatura...</div>
      </div>
    );
  }

  if (error || !sale) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-destructive mb-2">Erro: {getErrorMessage(error)}</div>
          <Link to="/" className="text-br-blue underline">← Voltar</Link>
        </div>
      </div>
    );
  }

  const invoiceData: InvoiceData = {
    invoiceNumber: sale.invoiceNumber,
    createdAt: sale.createdAt,
    customer: sale.customer ? {
      name: sale.customer.name,
      docNumber: sale.customer.docNumber,
      address: sale.customer.address,
      email: sale.customer.email,
      phone: sale.customer.phone,
    } : null,
    seller: { name: sale.seller?.name || 'Vendedor' },
    branch: sale.branch ? {
      name: sale.branch.name,
      address: sale.branch.address,
      phone: sale.branch.phone,
    } : null,
    items: (sale.items || []).map((it: any) => ({
      productName: it.productName,
      sku: it.sku,
      quantity: it.quantity,
      unitPrice: it.unitPrice,
      discountPct: it.discountPct || 0,
      totalPrice: it.totalPrice,
    })),
    subtotal: sale.subtotal,
    discountPct: sale.discountPct,
    discountAmount: sale.discountAmount,
    taxPct: sale.taxPct,
    taxAmount: sale.taxAmount,
    total: sale.total,
    paymentMethod: sale.paymentMethod,
    notes: sale.notes,
    status: sale.status,
    cancelReason: sale.cancelReason,
    settings: settings ? {
      companyName: settings.companyName,
      legalName: settings.legalName,
      taxId: settings.taxId,
      currencySymbol: settings.currencySymbol,
    } : undefined,
  };

  return (
    <div className="invoice-page">
      {/* MEJORA 3: Enlace pequeño "← Volver" fuera del área de la hoja */}
      <Link
        to="/pos"
        className="no-print absolute top-4 left-4 text-sm text-muted-foreground hover:text-br-blue flex items-center gap-1"
      >
        <ArrowLeft className="w-4 h-4" /> Volver al POS
      </Link>

      {/* MEJORA 3: Botones flotantes — solo Imprimir y Descargar PDF, ningún otro */}
      <div className="no-print fixed top-4 right-4 flex gap-2 z-10">
        <button
          onClick={handlePrint}
          className="h-10 px-4 rounded-md bg-br-green hover:bg-br-green-dark text-white font-medium flex items-center gap-2 shadow-lg"
        >
          <Printer className="w-4 h-4" /> Imprimir
        </button>
        <button
          onClick={handleDownloadPDF}
          className="h-10 px-4 rounded-md border border-br-blue text-br-blue hover:bg-br-blue/5 font-medium flex items-center gap-2 shadow-lg bg-white"
        >
          <FileDown className="w-4 h-4" /> Descargar PDF
        </button>
      </div>

      {/* La factura A4 */}
      <InvoicePrint data={invoiceData} />
    </div>
  );
}
