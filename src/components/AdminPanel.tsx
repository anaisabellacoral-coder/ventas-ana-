import React, { useEffect, useMemo, useState } from 'react';
import {
  BarChart3,
  Box,
  ClipboardList,
  Edit3,
  Lock,
  Plus,
  Printer,
  Trash2,
  Truck,
  Users,
} from 'lucide-react';
import {
  AGE_RANGE_LABELS,
  ORDER_STATUS_LABELS,
  PAYMENT_METHOD_LABELS,
  SENSORY_SYSTEM_LABELS,
} from '../data/colombia';
import { useStore } from '../context/StoreContext';
import {
  AgeRange,
  ChewResistance,
  CityCodRule,
  IllustrationKey,
  InventoryLog,
  NoiseLevel,
  Order,
  OrderStatus,
  Product,
  SensoryProfile,
  SensorySystem,
  Subscription,
  TextureType,
} from '../types';
import { formatCOP } from '../utils/format';

type AdminTab = 'dashboard' | 'catalog' | 'orders' | 'subscriptions';

export const AdminPanel: React.FC = () => {
  const { refreshData, notify, setProducts, setCityCodRules } = useStore();

  const [authenticated, setAuthenticated] = useState(false);
  const [pin, setPin] = useState('2026');
  const [use2FA, setUse2FA] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('482910');
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  const [adminProducts, setAdminProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [inventoryLogs, setInventoryLogs] = useState<InventoryLog[]>([]);
  const [codRules, setCodRules] = useState<CityCodRule[]>([]);

  // Order filters & tracking input
  const [orderStatusFilter, setOrderStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [trackingDrafts, setTrackingDrafts] = useState<Record<string, string>>({});
  const [packingOrder, setPackingOrder] = useState<Order | null>(null);

  // Product Form Modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [showProductForm, setShowProductForm] = useState(false);
  const [formName, setFormName] = useState('');
  const [formSku, setFormSku] = useState('');
  const [formPrice, setFormPrice] = useState(85000);
  const [formSalePrice, setFormSalePrice] = useState<string>('');
  const [formCategory, setFormCategory] = useState('Regulación Sensorial');
  const [formShortDesc, setFormShortDesc] = useState('');
  const [formLongDesc, setFormLongDesc] = useState('');
  const [formMaterials, setFormMaterials] = useState('Silicona grado alimenticio libre de BPA y ftalatos');
  const [formWeight, setFormWeight] = useState(300);
  const [formNoise, setFormNoise] = useState<NoiseLevel>('silencioso');
  const [formTexture, setFormTexture] = useState<TextureType>('liso');
  const [formChew, setFormChew] = useState<ChewResistance>('na');
  const [formGuide, setFormGuide] = useState('');
  const [formLowStock, setFormLowStock] = useState(4);
  const [formIllustration, setFormIllustration] = useState<IllustrationKey>('fidget_cube');
  const [formSystems, setFormSystems] = useState<SensorySystem[]>(['tactil']);
  const [formProfiles, setFormProfiles] = useState<SensoryProfile[]>(['hipersensibilidad']);
  const [formAges, setFormAges] = useState<AgeRange[]>(['6-12']);
  const [formVariantLabel, setFormVariantLabel] = useState('Estándar · Verde Salvia');
  const [formVariantStock, setFormVariantStock] = useState(12);

  const loadAdminOverview = async () => {
    try {
      setLoadingAdmin(true);
      const res = await fetch('/api/admin/overview');
      if (!res.ok) throw new Error('Error al cargar datos del panel');
      const data = await res.json();
      setAdminProducts(data.products || []);
      setOrders(data.orders || []);
      setSubscriptions(data.subscriptions || []);
      setInventoryLogs(data.inventoryLogs || []);
      setCodRules(data.cityCodRules || []);
    } catch {
      notify('No pudimos cargar las métricas del panel.');
    } finally {
      setLoadingAdmin(false);
    }
  };

  useEffect(() => {
    if (authenticated) {
      loadAdminOverview();
    }
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pin,
          twoFactorCode: use2FA ? twoFactorCode : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Acceso denegado');
      setAuthenticated(true);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Error de autenticación');
    }
  };

  // Metrics
  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'cancelado');
    const totalSales = validOrders.reduce((sum, o) => sum + o.total, 0);
    const avgTicket = validOrders.length ? Math.round(totalSales / validOrders.length) : 0;

    const productUnits: Record<string, number> = {};
    for (const o of validOrders) {
      for (const it of o.items) {
        productUnits[it.productName] = (productUnits[it.productName] || 0) + it.quantity;
      }
    }
    const topProducts = Object.entries(productUnits)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4);

    const byPayment: Record<string, number> = {};
    for (const o of validOrders) {
      byPayment[o.paymentMethod] = (byPayment[o.paymentMethod] || 0) + o.total;
    }

    const lowStockItems = adminProducts.flatMap((p) =>
      p.variants
        .filter((v) => v.stock <= p.lowStockThreshold)
        .map((v) => ({ product: p, variant: v }))
    );

    const activeSubsCount = subscriptions.filter((s) => s.status === 'activa').length;

    return {
      totalSales,
      orderCount: validOrders.length,
      avgTicket,
      topProducts,
      byPayment,
      lowStockItems,
      activeSubsCount,
    };
  }, [orders, adminProducts, subscriptions]);

  // Open product form
  const openNewProductForm = () => {
    setEditingProduct(null);
    setFormName('');
    setFormSku(`CS-NEW-${Math.floor(100 + Math.random() * 900)}`);
    setFormPrice(85000);
    setFormSalePrice('');
    setFormCategory('Regulación Sensorial');
    setFormShortDesc('');
    setFormLongDesc('');
    setFormMaterials('Silicona grado alimenticio 100% libre de BPA');
    setFormWeight(250);
    setFormNoise('silencioso');
    setFormTexture('liso');
    setFormChew('na');
    setFormGuide('Usar en sesiones tranquilas bajo acompañamiento inicial.');
    setFormLowStock(4);
    setFormIllustration('fidget_cube');
    setFormSystems(['tactil']);
    setFormProfiles(['hipersensibilidad']);
    setFormAges(['6-12']);
    setFormVariantLabel('Estándar · Verde Salvia');
    setFormVariantStock(10);
    setShowProductForm(true);
  };

  const openEditProductForm = (p: Product) => {
    setEditingProduct(p);
    setFormName(p.name);
    setFormSku(p.sku);
    setFormPrice(p.price);
    setFormSalePrice(p.salePrice ? String(p.salePrice) : '');
    setFormCategory(p.category);
    setFormShortDesc(p.shortDescription);
    setFormLongDesc(p.longDescription);
    setFormMaterials(p.materials);
    setFormWeight(p.weightGrams);
    setFormNoise(p.noiseLevel);
    setFormTexture(p.texture);
    setFormChew(p.chewResistance);
    setFormGuide(p.therapeuticGuide);
    setFormLowStock(p.lowStockThreshold);
    setFormIllustration(p.illustrationKey);
    setFormSystems(p.sensorySystems);
    setFormProfiles(p.sensoryProfiles);
    setFormAges(p.ageRanges);
    setFormVariantLabel(p.variants[0]?.label || 'Estándar');
    setFormVariantStock(p.variants[0]?.stock ?? 0);
    setShowProductForm(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: formName,
      sku: formSku,
      price: Number(formPrice),
      salePrice: formSalePrice ? Number(formSalePrice) : undefined,
      category: formCategory,
      shortDescription: formShortDesc,
      longDescription: formLongDesc || formShortDesc,
      materials: formMaterials,
      weightGrams: Number(formWeight),
      noiseLevel: formNoise,
      texture: formTexture,
      chewResistance: formChew,
      therapeuticGuide: formGuide,
      lowStockThreshold: Number(formLowStock),
      illustrationKey: formIllustration,
      sensorySystems: formSystems,
      sensoryProfiles: formProfiles,
      ageRanges: formAges,
      variants: editingProduct
        ? editingProduct.variants.map((v, idx) =>
            idx === 0 ? { ...v, label: formVariantLabel, stock: Number(formVariantStock) } : v
          )
        : [
            {
              id: `var-${Date.now()}`,
              label: formVariantLabel,
              priceDelta: 0,
              stock: Number(formVariantStock),
              skuSuffix: 'STD',
            },
          ],
    };

    try {
      const url = editingProduct ? `/api/products/${editingProduct.id}` : '/api/products';
      const method = editingProduct ? 'PUT' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Error al guardar producto');
      setShowProductForm(false);
      await loadAdminOverview();
      await refreshData();
      notify(editingProduct ? 'Producto actualizado.' : 'Producto creado en catálogo.');
    } catch {
      notify('No pudimos guardar el producto.');
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    try {
      const res = await fetch(`/api/products/${product.id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Error al eliminar');
      setAdminProducts((prev) => prev.filter((p) => p.id !== product.id));
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      notify(`Producto "${product.name}" eliminado.`);
    } catch {
      notify('No se pudo eliminar el producto.');
    }
  };

  const handleAdjustStock = async (productId: string, variantId: string, delta: number) => {
    try {
      const res = await fetch(`/api/products/${productId}/stock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          variantId,
          delta,
          reason: delta > 0 ? 'Ingreso manual en bodega' : 'Salida manual en bodega',
        }),
      });
      if (!res.ok) throw new Error('Error al ajustar stock');
      const data = await res.json();
      setAdminProducts((prev) => prev.map((p) => (p.id === productId ? data.product : p)));
      setInventoryLogs(data.logs || []);
      await refreshData();
    } catch {
      notify('Error al actualizar inventario.');
    }
  };

  const handleUpdateOrder = async (
    orderId: string,
    updates: { status?: OrderStatus; trackingNumber?: string }
  ) => {
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Error al actualizar pedido');
      const updated = (await res.json()) as Order;
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
      notify(
        updates.trackingNumber
          ? `Guía asignada y cliente notificado (${updated.orderNumber}).`
          : `Estado actualizado (${ORDER_STATUS_LABELS[updated.status]}).`
      );
    } catch {
      notify('No se pudo actualizar el pedido.');
    }
  };

  const handleToggleCod = async (rule: CityCodRule) => {
    try {
      const res = await fetch('/api/admin/shipping-cod', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          department: rule.department,
          municipality: rule.municipality,
          codEnabled: !rule.codEnabled,
        }),
      });
      if (!res.ok) throw new Error('Error');
      const updatedRules = (await res.json()) as CityCodRule[];
      setCodRules(updatedRules);
      setCityCodRules(updatedRules);
      notify(
        `Contraentrega ${!rule.codEnabled ? 'habilitado' : 'deshabilitado'} para ${rule.municipality}.`
      );
    } catch {
      notify('No se pudo actualizar la regla de contraentrega.');
    }
  };

  const handlePrintPackingSlip = (order: Order) => {
    setPackingOrder(order);
    window.setTimeout(() => window.print(), 120);
  };

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <form
          onSubmit={handleLogin}
          className="p-8 rounded-xl border space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex items-center gap-2.5">
            <Lock className="w-5 h-5" style={{ color: 'var(--accent-primary)' }} />
            <h1 className="font-display text-xl font-bold">Panel de Administración</h1>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Acceso protegido para gestión de catálogo, inventario, pedidos Wompi y suscripciones.
          </p>

          {authError && (
            <p className="text-xs font-medium p-3 rounded-lg border" style={{ color: '#991B1B', borderColor: '#FCA5A5', backgroundColor: '#FEF2F2' }}>
              {authError}
            </p>
          )}

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
              PIN de acceso (Demo: 2026)
            </label>
            <input
              type="password"
              required
              value={pin}
              onChange={(e) => setPin(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border font-mono text-sm min-h-[42px]"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
            />
          </div>

          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={use2FA}
              onChange={(e) => setUse2FA(e.target.checked)}
            />
            <span>Activar verificación 2FA opcional</span>
          </label>

          {use2FA && (
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Código TOTP 2FA (Demo: 482910)
              </label>
              <input
                type="text"
                value={twoFactorCode}
                onChange={(e) => setTwoFactorCode(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border font-mono text-sm min-h-[42px]"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
              />
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 rounded-lg text-sm font-semibold cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
          >
            Ingresar al backoffice
          </button>
        </form>
      </div>
    );
  }

  const filteredOrders =
    orderStatusFilter === 'all'
      ? orders
      : orders.filter((o) => o.status === orderStatusFilter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Printable Packing Slip (Hidden on screen, visible on print) */}
      {packingOrder && (
        <div className="hidden print-only p-8 bg-white text-black space-y-4 border border-black">
          <h1 className="text-xl font-bold">GUÍA DE EMPAQUE — CALMA &amp; SENTIDO COLOMBIA</h1>
          <p>
            <strong>Pedido:</strong> {packingOrder.orderNumber} · <strong>Fecha:</strong>{' '}
            {packingOrder.createdAt.slice(0, 10)}
          </p>
          <p>
            <strong>Destinatario:</strong> {packingOrder.customerName} (C.C. {packingOrder.customerDocument}) · Tel: {packingOrder.customerPhone}
          </p>
          <p>
            <strong>Dirección:</strong> {packingOrder.address}, {packingOrder.municipality} ({packingOrder.department})
          </p>
          <p>
            <strong>Transportadora:</strong> {packingOrder.carrier} · <strong>Guía:</strong>{' '}
            {packingOrder.trackingNumber || 'Por asignar'}
          </p>
          <table className="w-full border-collapse border border-black text-sm mt-4">
            <thead>
              <tr>
                <th className="border border-black p-2 text-left">SKU</th>
                <th className="border border-black p-2 text-left">Producto</th>
                <th className="border border-black p-2 text-left">Variante</th>
                <th className="border border-black p-2 text-right">Cant.</th>
              </tr>
            </thead>
            <tbody>
              {packingOrder.items.map((it) => (
                <tr key={it.sku}>
                  <td className="border border-black p-2 font-mono">{it.sku}</td>
                  <td className="border border-black p-2">{it.productName}</td>
                  <td className="border border-black p-2">{it.variantLabel}</td>
                  <td className="border border-black p-2 text-right">{it.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Workspace Layout: Sidebar + Main Viewport */}
      <div className="no-print grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside
          className="lg:col-span-3 p-4 rounded-xl border h-fit space-y-1.5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <p className="px-3 py-2 text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>
            Panel de Administración
          </p>
          {(
            [
              { id: 'dashboard', label: 'Resumen y Reportes', icon: BarChart3 },
              { id: 'catalog', label: 'Catálogo e Inventario', icon: Box },
              { id: 'orders', label: 'Pedidos y Logística', icon: Truck },
              { id: 'subscriptions', label: 'Suscripciones y Clientes', icon: Users },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className="w-full px-3 py-2.5 rounded-lg text-sm font-medium flex items-center gap-2.5 text-left cursor-pointer min-h-[42px]"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                }}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          {loadingAdmin && (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Actualizando datos del panel...
            </p>
          )}

          {/* TAB 1: DASHBOARD & REPORTS */}
          {activeTab === 'dashboard' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <div>
                  <h1 className="font-display text-2xl font-bold">Resumen Comercial</h1>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Métricas operativas en Pesos Colombianos (COP).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('catalog')}
                  className="px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer min-h-[38px]"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
                >
                  Gestionar inventario
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Ventas acumuladas</p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums">{formatCOP(metrics.totalSales)}</p>
                </div>
                <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Ticket promedio</p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums">{formatCOP(metrics.avgTicket)}</p>
                </div>
                <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Pedidos activos</p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums">{metrics.orderCount}</p>
                </div>
                <div className="p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Suscriptores activos</p>
                  <p className="mt-1 font-mono text-xl font-bold tabular-nums">{metrics.activeSubsCount}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-5 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                  <h2 className="font-display text-base font-bold">Productos más vendidos</h2>
                  {metrics.topProducts.map(([name, qty]) => (
                    <div key={name} className="flex justify-between gap-3 text-sm py-1.5 border-b last:border-b-0" style={{ borderColor: 'var(--border-hairline)' }}>
                      <span className="truncate">{name}</span>
                      <span className="font-mono font-semibold tabular-nums shrink-0">{qty} u.</span>
                    </div>
                  ))}
                </div>

                <div className="p-5 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                  <h2 className="font-display text-base font-bold">Ingresos por método de pago</h2>
                  {Object.entries(metrics.byPayment).map(([method, amount]) => (
                    <div key={method} className="flex justify-between gap-3 text-sm py-1.5 border-b last:border-b-0" style={{ borderColor: 'var(--border-hairline)' }}>
                      <span className="truncate">{PAYMENT_METHOD_LABELS[method as keyof typeof PAYMENT_METHOD_LABELS] || method}</span>
                      <span className="font-mono font-semibold tabular-nums shrink-0">{formatCOP(amount)}</span>
                    </div>
                  ))}
                </div>
              </div>

              {metrics.lowStockItems.length > 0 && (
                <div className="p-5 rounded-xl border space-y-2.5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: '#D97706' }}>
                  <h2 className="font-display text-base font-bold" style={{ color: '#92400E' }}>
                    Alerta: Variantes con stock bajo ({metrics.lowStockItems.length})
                  </h2>
                  <div className="space-y-1.5 text-sm">
                    {metrics.lowStockItems.map(({ product, variant }) => (
                      <div key={variant.id} className="flex justify-between gap-4">
                        <span>
                          {product.name} — <span style={{ color: 'var(--text-secondary)' }}>{variant.label}</span>
                        </span>
                        <span className="font-mono font-semibold tabular-nums" style={{ color: '#92400E' }}>
                          Stock bajo: {variant.stock} u.
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CATALOG & INVENTORY */}
          {activeTab === 'catalog' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <div>
                  <h1 className="font-display text-2xl font-bold">Catálogo e Inventario</h1>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Crea o edita productos, variantes y controla el stock con alertas por umbral.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewProductForm}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer min-h-[40px]"
                  style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
                >
                  <Plus className="w-4 h-4" />
                  <span>Nuevo producto</span>
                </button>
              </div>

              {showProductForm && (
                <form
                  onSubmit={handleSaveProduct}
                  className="p-6 rounded-xl border space-y-4"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                >
                  <h2 className="font-display text-lg font-bold">
                    {editingProduct ? `Editar: ${editingProduct.name}` : 'Crear nuevo producto sensorial'}
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold mb-1">Nombre del producto</label>
                      <input
                        type="text"
                        required
                        value={formName}
                        onChange={(e) => setFormName(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">SKU</label>
                      <input
                        type="text"
                        required
                        value={formSku}
                        onChange={(e) => setFormSku(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border font-mono text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Precio normal (COP)</label>
                      <input
                        type="number"
                        required
                        value={formPrice}
                        onChange={(e) => setFormPrice(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border font-mono text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Precio oferta (opcional)</label>
                      <input
                        type="number"
                        value={formSalePrice}
                        onChange={(e) => setFormSalePrice(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border font-mono text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Peso exacto (g)</label>
                      <input
                        type="number"
                        required
                        value={formWeight}
                        onChange={(e) => setFormWeight(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border font-mono text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Alerta stock bajo</label>
                      <input
                        type="number"
                        required
                        value={formLowStock}
                        onChange={(e) => setFormLowStock(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border font-mono text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Categoría</label>
                      <input
                        type="text"
                        value={formCategory}
                        onChange={(e) => setFormCategory(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Nivel de ruido</label>
                      <select
                        value={formNoise}
                        onChange={(e) => setFormNoise(e.target.value as NoiseLevel)}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        <option value="silencioso">Silencioso</option>
                        <option value="suave">Suave</option>
                        <option value="sonoro">Sonoro</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Textura</label>
                      <select
                        value={formTexture}
                        onChange={(e) => setFormTexture(e.target.value as TextureType)}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        <option value="liso">Liso</option>
                        <option value="rugoso">Rugoso</option>
                        <option value="blando">Blando</option>
                        <option value="firme">Firme</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Resistencia oral</label>
                      <select
                        value={formChew}
                        onChange={(e) => setFormChew(e.target.value as ChewResistance)}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        <option value="na">No aplica</option>
                        <option value="leve">Leve</option>
                        <option value="moderado">Moderado</option>
                        <option value="fuerte">Fuerte</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Sistema sensorial</label>
                      <select
                        value={formSystems[0]}
                        onChange={(e) => setFormSystems([e.target.value as SensorySystem])}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        {Object.entries(SENSORY_SYSTEM_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Rango de edad</label>
                      <select
                        value={formAges[0]}
                        onChange={(e) => setFormAges([e.target.value as AgeRange])}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        {Object.entries(AGE_RANGE_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Ilustración estudio</label>
                      <select
                        value={formIllustration}
                        onChange={(e) => setFormIllustration(e.target.value as IllustrationKey)}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        <option value="fidget_cube">Cubo Táctil</option>
                        <option value="weighted_blanket">Cobija de Peso</option>
                        <option value="ear_defenders">Protectores Auditivos</option>
                        <option value="chew_pendant">Collar Masticable</option>
                        <option value="balance_stones">Piedras Vestibulares</option>
                        <option value="liquid_timer">Reloj Líquido</option>
                        <option value="compression_vest">Chaleco Propioceptivo</option>
                        <option value="tactile_brushes">Cepillos Táctiles</option>
                        <option value="visual_schedule">Tablero Rutinas</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">Variante principal</label>
                      <input
                        type="text"
                        required
                        value={formVariantLabel}
                        onChange={(e) => setFormVariantLabel(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">Stock inicial</label>
                      <input
                        type="number"
                        required
                        value={formVariantStock}
                        onChange={(e) => setFormVariantStock(Number(e.target.value))}
                        className="w-full px-3 py-2 rounded-lg border font-mono text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Descripción corta</label>
                    <input
                      type="text"
                      required
                      value={formShortDesc}
                      onChange={(e) => setFormShortDesc(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold mb-1">Materiales y guía terapéutica</label>
                    <textarea
                      rows={2}
                      value={formGuide}
                      onChange={(e) => setFormGuide(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border text-sm"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    />
                  </div>

                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowProductForm(false)}
                      className="px-4 py-2 rounded-lg border text-sm cursor-pointer"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-lg text-sm font-semibold cursor-pointer"
                      style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
                    >
                      Guardar producto
                    </button>
                  </div>
                </form>
              )}

              {/* Products & Variants Table */}
              <div className="rounded-xl border overflow-x-auto" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-xs" style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}>
                      <th className="p-3.5 text-left font-semibold">SKU / Producto</th>
                      <th className="p-3.5 text-right font-semibold">Precio COP</th>
                      <th className="p-3.5 text-left font-semibold">Variantes y Stock</th>
                      <th className="p-3.5 text-right font-semibold">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {adminProducts.map((p) => (
                      <tr key={p.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--border-hairline)' }}>
                        <td className="p-3.5 align-top">
                          <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{p.sku}</p>
                          <p className="font-semibold">{p.name}</p>
                        </td>
                        <td className="p-3.5 align-top text-right font-mono tabular-nums whitespace-nowrap">
                          {formatCOP(p.salePrice ?? p.price)}
                        </td>
                        <td className="p-3.5 align-top space-y-2">
                          {p.variants.map((v) => {
                            const isLow = v.stock <= p.lowStockThreshold;
                            return (
                              <div key={v.id} className="flex items-center justify-between gap-3 text-xs">
                                <span>{v.label}</span>
                                <div className="flex items-center gap-2 shrink-0">
                                  <span
                                    className="font-mono tabular-nums font-semibold"
                                    style={{ color: isLow ? '#B45309' : 'var(--text-primary)' }}
                                  >
                                    {isLow ? `Stock bajo (${v.stock})` : `Normal (${v.stock})`}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustStock(p.id, v.id, -1)}
                                    className="px-2 py-0.5 border rounded cursor-pointer"
                                    style={{ borderColor: 'var(--border-hairline)' }}
                                  >
                                    −1
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleAdjustStock(p.id, v.id, 1)}
                                    className="px-2 py-0.5 border rounded cursor-pointer"
                                    style={{ borderColor: 'var(--border-hairline)' }}
                                  >
                                    +1
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </td>
                        <td className="p-3.5 align-top text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => openEditProductForm(p)}
                            aria-label={`Editar ${p.name}`}
                            className="p-2 rounded-lg border mr-1.5 cursor-pointer"
                            style={{ borderColor: 'var(--border-hairline)' }}
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(p)}
                            aria-label={`Eliminar ${p.name}`}
                            className="p-2 rounded-lg border cursor-pointer"
                            style={{ borderColor: 'var(--border-hairline)' }}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Inventory Movements History */}
              <div className="p-5 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                <div className="flex items-center gap-2">
                  <ClipboardList className="w-4 h-4" />
                  <h2 className="font-display text-base font-bold">Historial de movimientos de inventario</h2>
                </div>
                <div className="space-y-2 max-h-64 overflow-y-auto text-xs">
                  {inventoryLogs.slice(0, 20).map((log) => (
                    <div key={log.id} className="flex flex-wrap justify-between gap-2 py-1.5 border-b last:border-b-0" style={{ borderColor: 'var(--border-hairline)' }}>
                      <span>
                        <strong>{log.productName}</strong> ({log.variantLabel}) — {log.reason}
                      </span>
                      <span className="font-mono tabular-nums font-semibold">
                        {log.delta > 0 ? `+${log.delta}` : log.delta} u. · {log.timestamp.slice(0, 10)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: ORDERS & LOGISTICS */}
          {activeTab === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <div>
                  <h1 className="font-display text-2xl font-bold">Pedidos y Logística</h1>
                  <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                    Asigna guías de transportadora, imprime guías de empaque y gestiona pago contraentrega.
                  </p>
                </div>
                <select
                  aria-label="Filtrar pedidos por estado"
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value as OrderStatus | 'all')}
                  className="px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                >
                  <option value="all">Todos los estados</option>
                  {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="p-5 rounded-xl border space-y-4"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                          {order.orderNumber} · {order.createdAt.slice(0, 10)} · {order.carrier}
                        </p>
                        <h3 className="font-display font-bold text-base mt-0.5">
                          {order.customerName} — {order.municipality}, {order.department}
                        </h3>
                        <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                          {order.address} · Tel: {order.customerPhone} · {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                        </p>
                      </div>

                      <div className="text-right">
                        <p className="font-mono text-base font-bold tabular-nums">{formatCOP(order.total)}</p>
                        <p className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>
                          Estado: {ORDER_STATUS_LABELS[order.status]}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-3 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleUpdateOrder(order.id, { status: e.target.value as OrderStatus })
                        }
                        className="px-3 py-2 rounded-lg border text-xs min-h-[38px]"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>

                      <div className="flex-1 min-w-[220px] flex items-center gap-2">
                        <input
                          type="text"
                          value={trackingDrafts[order.id] ?? order.trackingNumber ?? ''}
                          onChange={(e) =>
                            setTrackingDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                          }
                          placeholder="Número de guía transportadora..."
                          className="flex-1 px-3 py-2 rounded-lg border font-mono text-xs min-h-[38px]"
                          style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            handleUpdateOrder(order.id, {
                              trackingNumber: trackingDrafts[order.id] ?? order.trackingNumber ?? '',
                            })
                          }
                          className="px-3 py-2 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer min-h-[38px]"
                          style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
                        >
                          Guardar guía y notificar
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handlePrintPackingSlip(order)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium cursor-pointer min-h-[38px]"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Imprimir guía PDF</span>
                      </button>
                    </div>

                    {order.notificationSentNote && (
                      <p className="text-xs" style={{ color: 'var(--accent-primary)' }}>
                        {order.notificationSentNote}
                      </p>
                    )}
                  </div>
                ))}
              </div>

              {/* COD Configuration by Colombian City */}
              <div className="p-5 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                <h2 className="font-display text-base font-bold">
                  Habilitación de Pago Contraentrega por Municipio (Colombia)
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 text-xs">
                  {codRules.map((rule) => (
                    <label
                      key={`${rule.department}-${rule.municipality}`}
                      className="p-2.5 rounded-lg border flex items-center justify-between gap-2 cursor-pointer"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                    >
                      <span>
                        {rule.municipality} <span style={{ color: 'var(--text-muted)' }}>({rule.department})</span>
                      </span>
                      <input
                        type="checkbox"
                        checked={rule.codEnabled}
                        onChange={() => handleToggleCod(rule)}
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: SUBSCRIPTIONS & CUSTOMERS */}
          {activeTab === 'subscriptions' && (
            <div className="space-y-6">
              <div className="border-b pb-4" style={{ borderColor: 'var(--border-hairline)' }}>
                <h1 className="font-display text-2xl font-bold">Suscripciones y Clientes</h1>
                <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                  Control de cajas recurrentes activas y base de compradores en Colombia.
                </p>
              </div>

              <div className="rounded-xl border overflow-x-auto" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-xs" style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}>
                      <th className="p-3.5 text-left">Código / Cliente</th>
                      <th className="p-3.5 text-left">Perfil y Edad</th>
                      <th className="p-3.5 text-left">Frecuencia</th>
                      <th className="p-3.5 text-right">Cajas enviadas</th>
                      <th className="p-3.5 text-right">Valor</th>
                      <th className="p-3.5 text-left">Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {subscriptions.map((sub) => (
                      <tr key={sub.id} className="border-b last:border-b-0" style={{ borderColor: 'var(--border-hairline)' }}>
                        <td className="p-3.5">
                          <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>{sub.code}</p>
                          <p className="font-semibold">{sub.customerName}</p>
                          <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{sub.municipality}</p>
                        </td>
                        <td className="p-3.5 text-xs">
                          {sub.sensoryProfile} · {AGE_RANGE_LABELS[sub.ageRange]}
                        </td>
                        <td className="p-3.5 capitalize">{sub.cadence}</td>
                        <td className="p-3.5 text-right font-mono tabular-nums">{sub.boxesDelivered}</td>
                        <td className="p-3.5 text-right font-mono tabular-nums">{formatCOP(sub.price)}</td>
                        <td className="p-3.5 capitalize font-medium">{sub.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Customers Directory derived from Orders */}
              <div className="p-5 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
                <h2 className="font-display text-base font-bold">Historial de Compradores</h2>
                <div className="space-y-2 text-sm">
                  {orders.map((o) => (
                    <div key={o.id} className="flex flex-wrap justify-between gap-2 py-2 border-b last:border-b-0" style={{ borderColor: 'var(--border-hairline)' }}>
                      <div>
                        <span className="font-semibold">{o.customerName}</span>
                        <span className="text-xs ml-2" style={{ color: 'var(--text-muted)' }}>
                          {o.customerEmail} · {o.municipality}
                        </span>
                      </div>
                      <span className="font-mono text-xs tabular-nums">
                        {o.orderNumber} · {formatCOP(o.total)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
