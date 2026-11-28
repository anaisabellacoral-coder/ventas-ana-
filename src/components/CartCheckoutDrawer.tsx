import React, { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Minus, Plus, Trash2, X } from 'lucide-react';
import {
  FREE_SHIPPING_THRESHOLD_COP,
  PAYMENT_METHOD_LABELS,
} from '../data/colombia';
import { useStore } from '../context/StoreContext';
import { Order, PaymentMethod, ShippingQuote } from '../types';
import { formatCOP } from '../utils/format';

export const CartCheckoutDrawer: React.FC = () => {
  const {
    cart,
    cartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    clearCart,
    cityCodRules,
    refreshData,
    setLegalDoc,
    notify,
  } = useStore();

  const [step, setStep] = useState<'cart' | 'checkout' | 'receipt'>('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerDocument, setCustomerDocument] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [department, setDepartment] = useState('Bogotá D.C.');
  const [municipality, setMunicipality] = useState('Bogotá D.C.');
  const [address, setAddress] = useState('');
  const [selectedCarrier, setSelectedCarrier] = useState('Servientrega');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('wompi_nequi');
  const [nequiPhone, setNequiPhone] = useState('');
  const [pseBank, setPseBank] = useState('Bancolombia');
  const [habeasAccepted, setHabeasAccepted] = useState(false);

  const [quotes, setQuotes] = useState<ShippingQuote[]>([]);
  const [codEnabled, setCodEnabled] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const departments = useMemo(
    () => Array.from(new Set(cityCodRules.map((c) => c.department))),
    [cityCodRules]
  );

  const municipalities = useMemo(
    () => cityCodRules.filter((c) => c.department === department).map((c) => c.municipality),
    [cityCodRules, department]
  );

  useEffect(() => {
    if (municipalities.length && !municipalities.includes(municipality)) {
      setMunicipality(municipalities[0]);
    }
  }, [department, municipalities, municipality]);

  const subtotal = useMemo(
    () =>
      cart.reduce(
        (sum, item) =>
          sum + ((item.product.salePrice ?? item.product.price) + item.variant.priceDelta) * item.quantity,
        0
      ),
    [cart]
  );

  useEffect(() => {
    if (!cartOpen) return;
    const fetchQuotes = async () => {
      try {
        const res = await fetch('/api/shipping/quote', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ department, municipality, subtotal }),
        });
        if (!res.ok) return;
        const data = await res.json();
        setQuotes(data.quotes || []);
        setCodEnabled(Boolean(data.codEnabled));
        if (!data.codEnabled && paymentMethod === 'contraentrega') {
          setPaymentMethod('wompi_nequi');
        }
      } catch {
        // ignore transient quote error
      }
    };
    fetchQuotes();
  }, [cartOpen, department, municipality, subtotal, paymentMethod]);

  if (!cartOpen) return null;

  const activeQuote = quotes.find((q) => q.carrier === selectedCarrier) ?? quotes[0];
  const shippingCost = activeQuote?.cost ?? 0;
  const total = subtotal + shippingCost;
  const freeGap = Math.max(0, FREE_SHIPPING_THRESHOLD_COP - subtotal);

  const handleClose = () => {
    setCartOpen(false);
    if (step === 'receipt') {
      setStep('cart');
      setConfirmedOrder(null);
    }
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (!habeasAccepted) {
      setErrorMsg('Debes aceptar la política de tratamiento de datos (Ley 1581 de 2012).');
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName,
          customerDocument,
          customerEmail,
          customerPhone,
          department,
          municipality,
          address,
          carrier: selectedCarrier,
          paymentMethod,
          habeasDataAccepted: habeasAccepted,
          items: cart.map((c) => ({
            productId: c.product.id,
            variantId: c.variant.id,
            quantity: c.quantity,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'No pudimos procesar el pedido.');
      }
      setConfirmedOrder(data as Order);
      clearCart();
      await refreshData();
      setStep('receipt');
      notify(`Pedido ${(data as Order).orderNumber} confirmado.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Error al confirmar pedido.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-label="Bolsa de compras y checkout"
    >
      <div
        className="w-full max-w-xl h-full overflow-y-auto border-l flex flex-col justify-between"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Header */}
        <div
          className="px-6 py-4 border-b flex items-center justify-between gap-4 sticky top-0 z-10"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <div>
            <h2 className="font-display text-lg font-bold">
              {step === 'cart' && 'Bolsa de compras'}
              {step === 'checkout' && 'Finalizar compra en Colombia'}
              {step === 'receipt' && 'Pedido confirmado'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {step === 'cart' && `${cart.reduce((a, b) => a + b.quantity, 0)} artículos`}
              {step === 'checkout' && 'Pagos locales Wompi y transportadoras nacionales'}
              {step === 'receipt' && confirmedOrder?.orderNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar bolsa"
            className="p-2 rounded-lg border cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex-1">
          {step === 'cart' && (
            <>
              {cart.length === 0 ? (
                <div className="py-12 text-center">
                  <p className="font-display text-base font-semibold">Tu bolsa está vacía</p>
                  <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Explora el catálogo sensorial para elegir herramientas de regulación.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div
                    className="p-3.5 rounded-lg border text-xs"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    {freeGap > 0 ? (
                      <span>
                        Te faltan <strong className="font-mono tabular-nums">{formatCOP(freeGap)}</strong> para obtener envío nacional gratuito.
                      </span>
                    ) : (
                      <span className="font-medium" style={{ color: 'var(--text-primary)' }}>
                        Tu pedido califica para envío nacional gratuito en Colombia.
                      </span>
                    )}
                  </div>

                  {cart.map((item) => {
                    const unit = (item.product.salePrice ?? item.product.price) + item.variant.priceDelta;
                    return (
                      <div
                        key={`${item.product.id}-${item.variant.id}`}
                        className="p-4 rounded-xl border flex items-start justify-between gap-4"
                        style={{
                          backgroundColor: 'var(--bg-canvas)',
                          borderColor: 'var(--border-hairline)',
                        }}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">{item.product.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                            {item.variant.label}
                          </p>
                          <p className="font-mono text-sm font-semibold mt-2 tabular-nums">
                            {formatCOP(unit * item.quantity)}
                          </p>
                        </div>

                        <div className="flex flex-col items-end gap-2">
                          <div
                            className="inline-flex items-center border rounded-lg"
                            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                          >
                            <button
                              type="button"
                              aria-label="Restar"
                              onClick={() =>
                                updateCartQty(item.product.id, item.variant.id, item.quantity - 1)
                              }
                              className="p-2 cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="px-2.5 font-mono text-xs tabular-nums">{item.quantity}</span>
                            <button
                              type="button"
                              aria-label="Sumar"
                              onClick={() =>
                                updateCartQty(item.product.id, item.variant.id, item.quantity + 1)
                              }
                              className="p-2 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.product.id, item.variant.id)}
                            className="inline-flex items-center gap-1 text-xs cursor-pointer"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Quitar</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}

          {step === 'checkout' && (
            <form id="checkout-form" onSubmit={handleSubmitOrder} className="space-y-6">
              {errorMsg && (
                <div className="p-3.5 rounded-lg border text-sm" style={{ borderColor: '#B91C1C', color: '#991B1B', backgroundColor: '#FEF2F2' }}>
                  {errorMsg}
                </div>
              )}

              {/* Datos del comprador */}
              <div className="space-y-3">
                <h3 className="font-display text-sm font-bold">1. Datos de contacto y entrega</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Nombre completo
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Cédula (C.C. / C.E.)
                    </label>
                    <input
                      type="text"
                      required
                      value={customerDocument}
                      onChange={(e) => setCustomerDocument(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-sm font-mono min-h-[40px]"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Correo electrónico
                    </label>
                    <input
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    />
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Celular / WhatsApp (+57)
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="3001234567"
                      className="w-full px-3 py-2 rounded-lg border text-sm font-mono min-h-[40px]"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Departamento
                    </label>
                    <select
                      value={department}
                      onChange={(e) => setDepartment(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    >
                      {departments.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                      Municipio / Ciudad
                    </label>
                    <select
                      value={municipality}
                      onChange={(e) => setMunicipality(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    >
                      {municipalities.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Dirección exacta (barrio, torre/apto, referencias)
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Calle / Carrera, número, apartamento"
                    className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                  />
                </div>
              </div>

              {/* Transportadora */}
              <div className="space-y-2.5">
                <h3 className="font-display text-sm font-bold">2. Transportadora en Colombia</h3>
                <div className="space-y-2">
                  {quotes.map((q) => (
                    <label
                      key={q.carrier}
                      className="p-3 rounded-lg border flex items-center justify-between gap-3 text-sm cursor-pointer"
                      style={{
                        backgroundColor:
                          selectedCarrier === q.carrier ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                        borderColor:
                          selectedCarrier === q.carrier
                            ? 'var(--accent-primary)'
                            : 'var(--border-hairline)',
                      }}
                    >
                      <div className="flex items-center gap-2.5">
                        <input
                          type="radio"
                          name="carrier"
                          checked={selectedCarrier === q.carrier}
                          onChange={() => setSelectedCarrier(q.carrier)}
                        />
                        <div>
                          <p className="font-semibold">{q.carrier}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            {q.service} · {q.estimatedDays}
                          </p>
                        </div>
                      </div>
                      <span className="font-mono font-semibold tabular-nums">
                        {q.cost === 0 ? 'Gratis' : formatCOP(q.cost)}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Medios de pago locales */}
              <div className="space-y-2.5">
                <h3 className="font-display text-sm font-bold">
                  3. Método de pago local (Pasarela Wompi Colombia)
                </h3>
                <div className="space-y-2">
                  {(
                    [
                      'wompi_bancolombia',
                      'wompi_nequi',
                      'wompi_pse',
                      'wompi_daviplata',
                      'wompi_card_nu',
                      'contraentrega',
                    ] as PaymentMethod[]
                  ).map((method) => {
                    const isCod = method === 'contraentrega';
                    const disabled = isCod && !codEnabled;
                    return (
                      <label
                        key={method}
                        className={`p-3 rounded-lg border flex items-center justify-between gap-3 text-sm ${
                          disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
                        }`}
                        style={{
                          backgroundColor:
                            paymentMethod === method ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                          borderColor:
                            paymentMethod === method
                              ? 'var(--accent-primary)'
                              : 'var(--border-hairline)',
                        }}
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="radio"
                            name="paymentMethod"
                            disabled={disabled}
                            checked={paymentMethod === method}
                            onChange={() => setPaymentMethod(method)}
                          />
                          <span>{PAYMENT_METHOD_LABELS[method]}</span>
                        </div>
                        {isCod && !codEnabled && (
                          <span className="text-xs" style={{ color: 'var(--text-muted)' }}>
                            No disponible en {municipality}
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>

                {paymentMethod === 'wompi_nequi' && (
                  <div className="p-3 rounded-lg border text-xs space-y-1.5" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}>
                    <label className="block font-semibold">Número Nequi para notificación push</label>
                    <input
                      type="tel"
                      value={nequiPhone}
                      onChange={(e) => setNequiPhone(e.target.value)}
                      placeholder="Ej. 3001234567"
                      className="w-full px-3 py-2 rounded-md border font-mono text-sm"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                    />
                  </div>
                )}

                {paymentMethod === 'wompi_pse' && (
                  <div className="p-3 rounded-lg border text-xs space-y-1.5" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}>
                    <label className="block font-semibold">Selecciona tu banco PSE</label>
                    <select
                      value={pseBank}
                      onChange={(e) => setPseBank(e.target.value)}
                      className="w-full px-3 py-2 rounded-md border text-sm"
                      style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                    >
                      <option value="Bancolombia">Bancolombia</option>
                      <option value="Davivienda">Davivienda</option>
                      <option value="Banco de Bogotá">Banco de Bogotá</option>
                      <option value="Nu Colombia">Nu Colombia (Cuenta)</option>
                      <option value="BBVA Colombia">BBVA Colombia</option>
                      <option value="Nequi">Nequi</option>
                      <option value="DaviPlata">DaviPlata</option>
                    </select>
                  </div>
                )}
              </div>

              {/* Ley 1581 & Ley 1480 */}
              <div className="p-3.5 rounded-lg border space-y-2 text-xs" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={habeasAccepted}
                    onChange={(e) => setHabeasAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4"
                  />
                  <span style={{ color: 'var(--text-secondary)' }}>
                    Autorizo el tratamiento de mis datos personales conforme a la{' '}
                    <button
                      type="button"
                      onClick={() => setLegalDoc('habeas')}
                      className="underline font-semibold cursor-pointer"
                      style={{ color: 'var(--accent-primary)' }}
                    >
                      Ley 1581 de 2012 (Habeas Data)
                    </button>
                    .
                  </span>
                </label>
                <p style={{ color: 'var(--text-muted)' }}>
                  Al confirmar aceptas nuestros{' '}
                  <button
                    type="button"
                    onClick={() => setLegalDoc('consumer')}
                    className="underline cursor-pointer"
                  >
                    Términos, garantía y derecho de retracto (Ley 1480 de 2011)
                  </button>
                  .
                </p>
              </div>
            </form>
          )}

          {step === 'receipt' && confirmedOrder && (
            <div className="space-y-5">
              <div
                className="p-5 rounded-xl border"
                style={{
                  backgroundColor: 'var(--accent-soft)',
                  borderColor: 'var(--accent-primary)',
                }}
              >
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 shrink-0" style={{ color: 'var(--accent-primary)' }} />
                  <h3 className="font-display font-bold text-base">
                    Pedido {confirmedOrder.orderNumber} confirmado —{' '}
                    {confirmedOrder.paymentMethod === 'contraentrega'
                      ? 'Pago contraentrega programado'
                      : 'Pago aprobado vía Wompi'}
                  </h3>
                </div>
                <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Hemos descontado el inventario y enviado el comprobante a{' '}
                  <strong>{confirmedOrder.customerEmail}</strong>. Despacho vía{' '}
                  <strong>{confirmedOrder.carrier}</strong> hacia {confirmedOrder.municipality},{' '}
                  {confirmedOrder.department}.
                </p>
              </div>

              <div className="p-4 rounded-xl border space-y-2 text-sm" style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}>
                <p className="font-semibold">Resumen de compra</p>
                {confirmedOrder.items.map((it) => (
                  <div key={it.sku} className="flex justify-between gap-2 text-xs">
                    <span>
                      {it.quantity}× {it.productName} ({it.variantLabel})
                    </span>
                    <span className="font-mono tabular-nums">{formatCOP(it.unitPrice * it.quantity)}</span>
                  </div>
                ))}
                <div className="pt-2 border-t flex justify-between text-xs" style={{ borderColor: 'var(--border-hairline)' }}>
                  <span>Envío ({confirmedOrder.carrier})</span>
                  <span className="font-mono tabular-nums">
                    {confirmedOrder.shippingCost === 0 ? 'Gratis' : formatCOP(confirmedOrder.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between font-bold">
                  <span>Total COP</span>
                  <span className="font-mono tabular-nums">{formatCOP(confirmedOrder.total)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Sticky Footer */}
        <div
          className="p-6 border-t space-y-3"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          {step !== 'receipt' && cart.length > 0 && (
            <>
              <div className="flex justify-between text-sm">
                <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
                <span className="font-mono font-semibold tabular-nums">{formatCOP(subtotal)}</span>
              </div>
              {step === 'checkout' && (
                <>
                  <div className="flex justify-between text-sm">
                    <span style={{ color: 'var(--text-secondary)' }}>Envío ({selectedCarrier})</span>
                    <span className="font-mono font-semibold tabular-nums">
                      {shippingCost === 0 ? 'Gratis' : formatCOP(shippingCost)}
                    </span>
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                    <span>Total a pagar</span>
                    <span className="font-mono tabular-nums">{formatCOP(total)}</span>
                  </div>
                </>
              )}
            </>
          )}

          {step === 'cart' && cart.length > 0 && (
            <button
              type="button"
              onClick={() => setStep('checkout')}
              className="w-full py-3 rounded-lg text-sm font-semibold cursor-pointer min-h-[44px]"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
              }}
            >
              Continuar al envío y pago
            </button>
          )}

          {step === 'checkout' && (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('cart')}
                className="px-4 py-3 rounded-lg border text-sm font-medium cursor-pointer min-h-[44px]"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
                Volver
              </button>
              <button
                type="submit"
                form="checkout-form"
                disabled={submitting}
                className="flex-1 py-3 rounded-lg text-sm font-semibold cursor-pointer min-h-[44px]"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-ink)',
                }}
              >
                {submitting ? 'Procesando pago...' : `Confirmar pedido · ${formatCOP(total)}`}
              </button>
            </div>
          )}

          {step === 'receipt' && (
            <button
              type="button"
              onClick={handleClose}
              className="w-full py-3 rounded-lg text-sm font-semibold cursor-pointer min-h-[44px]"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
              }}
            >
              Volver a la tienda
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
