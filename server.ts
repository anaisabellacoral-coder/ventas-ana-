import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  calculateShippingQuotes,
  loadStore,
  saveStore,
} from './server/store';
import {
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethod,
  Product,
  Review,
  Subscription,
  WishList,
} from './src/types';

const PORT = 3000;
const ADMIN_PIN = process.env.ADMIN_PIN || '2026';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // Public bootstrap data
  app.get('/api/bootstrap', (_req: Request, res: Response) => {
    const db = loadStore();
    res.json({
      products: db.products,
      reviews: db.reviews,
      wishlists: db.wishlists,
      cityCodRules: db.cityCodRules,
      subscriptions: db.subscriptions,
    });
  });

  // Products CRUD
  app.get('/api/products', (_req: Request, res: Response) => {
    const db = loadStore();
    res.json(db.products);
  });

  app.post('/api/products', (req: Request, res: Response) => {
    const db = loadStore();
    const payload = req.body as Partial<Product>;
    if (!payload.name || !payload.sku || !payload.price || !payload.variants?.length) {
      res.status(400).json({ error: 'Nombre, SKU, precio y al menos una variante son obligatorios.' });
      return;
    }

    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      sku: String(payload.sku).trim(),
      name: String(payload.name).trim(),
      shortDescription: payload.shortDescription?.trim() || '',
      longDescription: payload.longDescription?.trim() || '',
      price: Number(payload.price),
      salePrice: payload.salePrice ? Number(payload.salePrice) : undefined,
      category: payload.category || 'Regulación Sensorial',
      illustrationKey: payload.illustrationKey || 'fidget_cube',
      sensoryProfiles: payload.sensoryProfiles?.length ? payload.sensoryProfiles : ['hipersensibilidad'],
      sensorySystems: payload.sensorySystems?.length ? payload.sensorySystems : ['tactil'],
      ageRanges: payload.ageRanges?.length ? payload.ageRanges : ['6-12'],
      goals: payload.goals?.length ? payload.goals : ['calma_ansiedad'],
      materials: payload.materials || 'Materiales certificados libres de BPA y ftalatos',
      weightGrams: Number(payload.weightGrams || 250),
      noiseLevel: payload.noiseLevel || 'silencioso',
      texture: payload.texture || 'liso',
      chewResistance: payload.chewResistance || 'na',
      therapeuticGuide: payload.therapeuticGuide || 'Uso supervisado según tolerancia sensorial.',
      videoDemoNote: payload.videoDemoNote || 'Vista demostrativa silenciosa sin audio automático.',
      lowStockThreshold: Number(payload.lowStockThreshold ?? 4),
      featured: Boolean(payload.featured),
      variants: payload.variants.map((v, idx) => ({
        id: v.id || `var-${Date.now()}-${idx}`,
        label: v.label,
        priceDelta: Number(v.priceDelta || 0),
        stock: Math.max(0, Number(v.stock || 0)),
        skuSuffix: v.skuSuffix || `V${idx + 1}`,
      })),
    };

    db.products.unshift(newProduct);
    for (const v of newProduct.variants) {
      db.inventoryLogs.unshift({
        id: `log-${Date.now()}-${v.id}`,
        productId: newProduct.id,
        productName: newProduct.name,
        variantLabel: v.label,
        delta: v.stock,
        reason: 'Creación inicial de producto',
        timestamp: new Date().toISOString(),
      });
    }
    saveStore(db);
    res.status(201).json(newProduct);
  });

  app.put('/api/products/:id', (req: Request, res: Response) => {
    const db = loadStore();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Producto no encontrado.' });
      return;
    }
    const existing = db.products[idx];
    const updates = req.body as Partial<Product>;
    const updated: Product = {
      ...existing,
      ...updates,
      id: existing.id,
      price: updates.price !== undefined ? Number(updates.price) : existing.price,
      salePrice: updates.salePrice ? Number(updates.salePrice) : undefined,
      weightGrams: updates.weightGrams !== undefined ? Number(updates.weightGrams) : existing.weightGrams,
      lowStockThreshold:
        updates.lowStockThreshold !== undefined ? Number(updates.lowStockThreshold) : existing.lowStockThreshold,
      variants: updates.variants?.length ? updates.variants : existing.variants,
    };
    db.products[idx] = updated;
    saveStore(db);
    res.json(updated);
  });

  app.delete('/api/products/:id', (req: Request, res: Response) => {
    const db = loadStore();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== req.params.id);
    if (db.products.length === before) {
      res.status(404).json({ error: 'Producto no encontrado.' });
      return;
    }
    saveStore(db);
    res.json({ ok: true });
  });

  // Manual inventory adjustment
  app.post('/api/products/:id/stock', (req: Request, res: Response) => {
    const db = loadStore();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Producto no encontrado.' });
      return;
    }
    const { variantId, delta, reason } = req.body as {
      variantId: string;
      delta: number;
      reason?: string;
    };
    const variant = product.variants.find((v) => v.id === variantId);
    if (!variant) {
      res.status(404).json({ error: 'Variante no encontrada.' });
      return;
    }
    const numericDelta = Number(delta);
    variant.stock = Math.max(0, variant.stock + numericDelta);
    db.inventoryLogs.unshift({
      id: `log-${Date.now()}`,
      productId: product.id,
      productName: product.name,
      variantLabel: variant.label,
      delta: numericDelta,
      reason: reason?.trim() || 'Ajuste manual en panel',
      timestamp: new Date().toISOString(),
    });
    saveStore(db);
    res.json({ product, logs: db.inventoryLogs.slice(0, 40) });
  });

  // Contextual Reviews
  app.post('/api/products/:id/reviews', (req: Request, res: Response) => {
    const db = loadStore();
    const product = db.products.find((p) => p.id === req.params.id);
    if (!product) {
      res.status(404).json({ error: 'Producto no encontrado.' });
      return;
    }
    const { authorName, rating, comment, contextTag } = req.body as Partial<Review>;
    if (!authorName || !comment || !rating) {
      res.status(400).json({ error: 'Nombre, calificación y comentario son obligatorios.' });
      return;
    }
    const review: Review = {
      id: `rev-${Date.now()}`,
      productId: product.id,
      authorName: authorName.trim(),
      rating: Math.min(5, Math.max(1, Number(rating))),
      comment: comment.trim(),
      contextTag: contextTag?.trim() || 'Compra verificada',
      verifiedPurchase: true,
      createdAt: new Date().toISOString(),
    };
    db.reviews.unshift(review);
    saveStore(db);
    res.status(201).json(review);
  });

  // Wishlists / Therapeutic Recommendation Lists
  app.post('/api/wishlists', (req: Request, res: Response) => {
    const db = loadStore();
    const { title, authorName, authorRole, notes, productIds } = req.body as Partial<WishList>;
    if (!title || !authorName) {
      res.status(400).json({ error: 'Título y autor son obligatorios.' });
      return;
    }
    const baseSlug = title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    const slug = `${baseSlug || 'lista'}-${Math.floor(100 + Math.random() * 900)}`;

    const created: WishList = {
      id: `wl-${Date.now()}`,
      slug,
      title: title.trim(),
      authorName: authorName.trim(),
      authorRole: authorRole || 'Terapeuta Ocupacional',
      notes: notes?.trim() || '',
      productIds: Array.isArray(productIds) ? productIds : [],
      createdAt: new Date().toISOString(),
    };
    db.wishlists.unshift(created);
    saveStore(db);
    res.status(201).json(created);
  });

  // Shipping quote for Colombia
  app.post('/api/shipping/quote', (req: Request, res: Response) => {
    const db = loadStore();
    const { department, municipality, subtotal } = req.body as {
      department: string;
      municipality: string;
      subtotal: number;
    };
    const quoteResult = calculateShippingQuotes(
      db,
      department || 'Bogotá D.C.',
      municipality || 'Bogotá D.C.',
      Number(subtotal || 0)
    );
    res.json(quoteResult);
  });

  // Create Order & Deduct Stock
  app.post('/api/orders', (req: Request, res: Response) => {
    const db = loadStore();
    const body = req.body as {
      customerName: string;
      customerDocument: string;
      customerEmail: string;
      customerPhone: string;
      department: string;
      municipality: string;
      address: string;
      carrier: string;
      paymentMethod: PaymentMethod;
      habeasDataAccepted: boolean;
      items: { productId: string; variantId: string; quantity: number }[];
    };

    if (!body.habeasDataAccepted) {
      res.status(400).json({ error: 'Debes aceptar la política de tratamiento de datos (Ley 1581 de 2012).' });
      return;
    }
    if (!body.customerName || !body.customerEmail || !body.customerPhone || !body.address || !body.items?.length) {
      res.status(400).json({ error: 'Completa todos los datos de envío y productos.' });
      return;
    }

    const resolvedItems: OrderItem[] = [];
    let subtotal = 0;

    for (const reqItem of body.items) {
      const product = db.products.find((p) => p.id === reqItem.productId);
      const variant = product?.variants.find((v) => v.id === reqItem.variantId);
      if (!product || !variant) {
        res.status(400).json({ error: 'Uno de los productos ya no está disponible.' });
        return;
      }
      if (variant.stock < reqItem.quantity) {
        res.status(400).json({ error: `Stock insuficiente para ${product.name} (${variant.label}).` });
        return;
      }
      const unitPrice = (product.salePrice ?? product.price) + variant.priceDelta;
      subtotal += unitPrice * reqItem.quantity;
      resolvedItems.push({
        productId: product.id,
        productName: product.name,
        variantId: variant.id,
        variantLabel: variant.label,
        sku: `${product.sku}-${variant.skuSuffix}`,
        quantity: reqItem.quantity,
        unitPrice,
      });
    }

    const { quotes, codEnabled } = calculateShippingQuotes(
      db,
      body.department,
      body.municipality,
      subtotal
    );

    if (body.paymentMethod === 'contraentrega' && !codEnabled) {
      res.status(400).json({ error: 'Pago contraentrega no está habilitado para este municipio.' });
      return;
    }

    const selectedQuote = quotes.find((q) => q.carrier === body.carrier) ?? quotes[0];
    const shippingCost = selectedQuote.cost;
    const total = subtotal + shippingCost;
    const isInstantPaid = body.paymentMethod !== 'contraentrega';

    // Deduct stock transactionally
    const orderNumber = `CS-2026-${1045 + db.orders.length}`;
    for (const item of resolvedItems) {
      const p = db.products.find((prod) => prod.id === item.productId);
      const v = p?.variants.find((vr) => vr.id === item.variantId);
      if (p && v) {
        v.stock = Math.max(0, v.stock - item.quantity);
        db.inventoryLogs.unshift({
          id: `log-${Date.now()}-${v.id}`,
          productId: p.id,
          productName: p.name,
          variantLabel: v.label,
          delta: -item.quantity,
          reason: `Venta confirmada (${orderNumber})`,
          timestamp: new Date().toISOString(),
        });
      }
    }

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerName: body.customerName.trim(),
      customerDocument: body.customerDocument?.trim() || 'N/A',
      customerEmail: body.customerEmail.trim(),
      customerPhone: body.customerPhone.trim(),
      department: body.department,
      municipality: body.municipality,
      address: body.address.trim(),
      carrier: selectedQuote.carrier,
      shippingCost,
      subtotal,
      total,
      paymentMethod: body.paymentMethod,
      paymentStatus: isInstantPaid ? 'aprobado' : 'pendiente',
      status: isInstantPaid ? 'pagado' : 'pendiente_pago',
      habeasDataAccepted: true,
      items: resolvedItems,
      createdAt: new Date().toISOString(),
    };

    db.orders.unshift(newOrder);
    saveStore(db);
    res.status(201).json(newOrder);
  });

  // Subscriptions
  app.get('/api/subscriptions', (_req: Request, res: Response) => {
    const db = loadStore();
    res.json(db.subscriptions);
  });

  app.post('/api/subscriptions', (req: Request, res: Response) => {
    const db = loadStore();
    const body = req.body as Partial<Subscription>;
    if (!body.customerName || !body.customerEmail || !body.cadence) {
      res.status(400).json({ error: 'Nombre, correo y frecuencia son obligatorios.' });
      return;
    }
    const price = body.cadence === 'mensual' ? 149000 : 135000;
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + (body.cadence === 'mensual' ? 30 : 60));

    const sub: Subscription = {
      id: `sub-${Date.now()}`,
      code: `CAJA-2026-${100 + db.subscriptions.length}`,
      customerName: body.customerName.trim(),
      customerEmail: body.customerEmail.trim(),
      customerPhone: body.customerPhone?.trim() || '3000000000',
      department: body.department || 'Bogotá D.C.',
      municipality: body.municipality || 'Bogotá D.C.',
      cadence: body.cadence,
      price,
      sensoryProfile: body.sensoryProfile || 'hipersensibilidad',
      ageRange: body.ageRange || '6-12',
      primarySystem: body.primarySystem || 'tactil',
      status: 'activa',
      nextBillingDate: nextDate.toISOString().slice(0, 10),
      boxesDelivered: 1,
      createdAt: new Date().toISOString(),
    };

    db.subscriptions.unshift(sub);
    saveStore(db);
    res.status(201).json(sub);
  });

  app.patch('/api/subscriptions/:id', (req: Request, res: Response) => {
    const db = loadStore();
    const sub = db.subscriptions.find((s) => s.id === req.params.id);
    if (!sub) {
      res.status(404).json({ error: 'Suscripción no encontrada.' });
      return;
    }
    const { status, sensoryProfile, ageRange, primarySystem, cadence } = req.body as Partial<Subscription>;
    if (status) sub.status = status;
    if (sensoryProfile) sub.sensoryProfile = sensoryProfile;
    if (ageRange) sub.ageRange = ageRange;
    if (primarySystem) sub.primarySystem = primarySystem;
    if (cadence) {
      sub.cadence = cadence;
      sub.price = cadence === 'mensual' ? 149000 : 135000;
    }
    saveStore(db);
    res.json(sub);
  });

  // Admin auth + overview
  app.post('/api/admin/auth', (req: Request, res: Response) => {
    const { pin, twoFactorCode } = req.body as { pin: string; twoFactorCode?: string };
    if (pin !== ADMIN_PIN) {
      res.status(401).json({ error: 'PIN de administrador incorrecto.' });
      return;
    }
    if (twoFactorCode !== undefined && twoFactorCode.trim() !== '' && twoFactorCode.trim() !== '482910') {
      res.status(401).json({ error: 'Código 2FA inválido (usa 482910 en entorno de prueba).' });
      return;
    }
    res.json({ authenticated: true, role: 'Administrador General' });
  });

  app.get('/api/admin/overview', (_req: Request, res: Response) => {
    const db = loadStore();
    res.json({
      orders: db.orders,
      subscriptions: db.subscriptions,
      inventoryLogs: db.inventoryLogs,
      cityCodRules: db.cityCodRules,
      products: db.products,
    });
  });

  app.patch('/api/admin/orders/:id', (req: Request, res: Response) => {
    const db = loadStore();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Pedido no encontrado.' });
      return;
    }
    const { status, trackingNumber } = req.body as {
      status?: OrderStatus;
      trackingNumber?: string;
    };
    if (status) {
      order.status = status;
      if (status === 'pagado' || status === 'entregado') {
        order.paymentStatus = 'aprobado';
      }
    }
    if (trackingNumber !== undefined && trackingNumber.trim() !== '') {
      order.trackingNumber = trackingNumber.trim();
      order.trackingUrl = `https://rastreo.calmasentido.co/?carrier=${encodeURIComponent(order.carrier)}&guia=${encodeURIComponent(order.trackingNumber)}`;
      order.notificationSentNote = `Notificación enviada a ${order.customerEmail} y WhatsApp +57 ${order.customerPhone}`;
      if (order.status === 'pagado' || order.status === 'en_preparacion') {
        order.status = 'enviado';
      }
    }
    saveStore(db);
    res.json(order);
  });

  app.patch('/api/admin/shipping-cod', (req: Request, res: Response) => {
    const db = loadStore();
    const { department, municipality, codEnabled } = req.body as {
      department: string;
      municipality: string;
      codEnabled: boolean;
    };
    const rule = db.cityCodRules.find(
      (c) => c.department === department && c.municipality === municipality
    );
    if (!rule) {
      res.status(404).json({ error: 'Municipio no encontrado.' });
      return;
    }
    rule.codEnabled = Boolean(codEnabled);
    saveStore(db);
    res.json(db.cityCodRules);
  });

  // Vite middleware in development, static serve in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
