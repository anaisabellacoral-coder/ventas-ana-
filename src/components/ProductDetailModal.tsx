import React, { useEffect, useState } from 'react';
import { Check, Play, Pause, Star, X } from 'lucide-react';
import {
  AGE_RANGE_LABELS,
  CHEW_LABELS,
  NOISE_LABELS,
  SENSORY_SYSTEM_LABELS,
  TEXTURE_LABELS,
} from '../data/colombia';
import { useStore } from '../context/StoreContext';
import { formatCOP, formatWeight } from '../utils/format';
import { ProductIllustration } from './ProductIllustration';

export const ProductDetailModal: React.FC = () => {
  const {
    calmMode,
    selectedProduct,
    setSelectedProduct,
    reviews,
    setReviews,
    wishlists,
    setWishlists,
    addToCart,
    notify,
  } = useStore();

  const [selectedVariantId, setSelectedVariantId] = useState<string>('');
  const [qty, setQty] = useState(1);
  const [demoPlaying, setDemoPlaying] = useState(false);

  // Add to list quick state
  const [targetListId, setTargetListId] = useState<string>('');

  // Contextual review submission
  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [contextTag, setContextTag] = useState('Comprado para niño de 6 años · Uso en casa');
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (selectedProduct) {
      const firstAvail =
        selectedProduct.variants.find((v) => v.stock > 0) ?? selectedProduct.variants[0];
      setSelectedVariantId(firstAvail?.id || '');
      setQty(1);
      setDemoPlaying(false);
      setTargetListId(wishlists[0]?.id || '');
    }
  }, [selectedProduct, wishlists]);

  // Dynamic Schema.org Product JSON-LD for SEO
  useEffect(() => {
    if (!selectedProduct) return;
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'product-jsonld';
    const totalStock = selectedProduct.variants.reduce((a, b) => a + b.stock, 0);
    script.text = JSON.stringify({
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: selectedProduct.name,
      sku: selectedProduct.sku,
      description: selectedProduct.longDescription,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'COP',
        price: selectedProduct.salePrice ?? selectedProduct.price,
        availability:
          totalStock > 0
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
      },
    });
    document.head.appendChild(script);
    return () => {
      document.getElementById('product-jsonld')?.remove();
    };
  }, [selectedProduct]);

  if (!selectedProduct) return null;

  const activeVariant =
    selectedProduct.variants.find((v) => v.id === selectedVariantId) ??
    selectedProduct.variants[0];
  const basePrice = selectedProduct.salePrice ?? selectedProduct.price;
  const finalPrice = basePrice + (activeVariant?.priceDelta || 0);
  const productReviews = reviews.filter((r) => r.productId === selectedProduct.id);

  const handleAddToBag = () => {
    if (!activeVariant) return;
    addToCart(selectedProduct, activeVariant, qty);
  };

  const handleAddToWishlist = () => {
    if (!targetListId) return;
    setWishlists((prev) =>
      prev.map((wl) => {
        if (wl.id !== targetListId) return wl;
        if (wl.productIds.includes(selectedProduct.id)) return wl;
        return { ...wl, productIds: [...wl.productIds, selectedProduct.id] };
      })
    );
    const listTitle = wishlists.find((w) => w.id === targetListId)?.title || 'lista';
    notify(`Producto agregado a "${listTitle}"`);
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authorName.trim() || !comment.trim()) return;
    try {
      setSubmittingReview(true);
      const res = await fetch(`/api/products/${selectedProduct.id}/reviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ authorName, rating, contextTag, comment }),
      });
      if (!res.ok) throw new Error('Error al guardar reseña');
      const created = await res.json();
      setReviews((prev) => [created, ...prev]);
      setAuthorName('');
      setComment('');
      notify('Gracias. Tu reseña contextual ha sido publicada.');
    } catch {
      notify('No pudimos publicar la reseña en este momento.');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-40 overflow-y-auto bg-black/40 p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        className="max-w-5xl mx-auto rounded-xl border overflow-hidden my-4"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
      >
        {/* Top bar */}
        <div
          className="px-6 py-4 border-b flex items-center justify-between gap-4"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <p className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
            SKU {selectedProduct.sku} · {selectedProduct.category}
          </p>
          <button
            type="button"
            onClick={() => setSelectedProduct(null)}
            aria-label="Cerrar ficha del producto"
            className="p-2 rounded-lg border cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Sticky Gallery & Silent Demo Preview */}
          <div className="lg:col-span-6 space-y-4">
            <div
              className="aspect-[4/3] rounded-xl border overflow-hidden relative"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className={demoPlaying && !calmMode ? 'scale-105 transition-transform duration-700 w-full h-full' : 'w-full h-full'}>
                <ProductIllustration
                  illustrationKey={selectedProduct.illustrationKey}
                  calmMode={calmMode}
                />
              </div>
            </div>

            <div
              className="p-4 rounded-xl border flex items-center justify-between gap-4"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div>
                <p className="text-xs font-semibold" style={{ color: 'var(--text-primary)' }}>
                  Vista demostrativa sin audio automático
                </p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                  {selectedProduct.videoDemoNote}
                </p>
              </div>
              <button
                type="button"
                disabled={calmMode}
                onClick={() => setDemoPlaying((v) => !v)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 min-h-[36px]"
                style={{
                  borderColor: 'var(--border-hairline)',
                  backgroundColor: 'var(--bg-surface)',
                }}
              >
                {demoPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{calmMode ? 'Pausado (Calma)' : demoPlaying ? 'Pausar' : 'Ver movimiento'}</span>
              </button>
            </div>
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
            <div>
              <h2 id="pdp-title" className="font-display text-2xl font-bold leading-snug">
                {selectedProduct.name}
              </h2>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                {selectedProduct.longDescription}
              </p>

              <div className="mt-4 flex items-baseline gap-3">
                <span className="font-mono text-2xl font-bold tabular-nums">
                  {formatCOP(finalPrice)}
                </span>
                {selectedProduct.salePrice && (
                  <span className="font-mono text-sm line-through tabular-nums" style={{ color: 'var(--text-muted)' }}>
                    {formatCOP(selectedProduct.price + (activeVariant?.priceDelta || 0))}
                  </span>
                )}
              </div>

              {/* Variants */}
              <div className="mt-5">
                <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
                  Variante (Peso / Talla / Color):
                </p>
                <div className="space-y-2">
                  {selectedProduct.variants.map((variant) => {
                    const isSelected = variant.id === activeVariant?.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariantId(variant.id)}
                        className="w-full px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-3 text-sm cursor-pointer min-h-[42px]"
                        style={{
                          borderColor: isSelected
                            ? 'var(--accent-primary)'
                            : 'var(--border-hairline)',
                          backgroundColor: isSelected ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                        }}
                      >
                        <span className="font-medium">{variant.label}</span>
                        <span className="font-mono text-xs tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                          {variant.stock > 0 ? `${variant.stock} disponibles` : 'Agotado'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quantity & Primary CTA */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <div
                  className="inline-flex items-center border rounded-lg"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <button
                    type="button"
                    aria-label="Disminuir cantidad"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-sm font-semibold cursor-pointer min-h-[42px]"
                  >
                    −
                  </button>
                  <span className="px-3 font-mono text-sm tabular-nums">{qty}</span>
                  <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    onClick={() =>
                      setQty((q) => Math.min(activeVariant?.stock || 1, q + 1))
                    }
                    className="px-3 py-2 text-sm font-semibold cursor-pointer min-h-[42px]"
                  >
                    +
                  </button>
                </div>

                <button
                  type="button"
                  disabled={!activeVariant || activeVariant.stock <= 0}
                  onClick={handleAddToBag}
                  className="flex-1 px-6 py-2.5 rounded-lg text-sm font-semibold cursor-pointer disabled:opacity-45 min-h-[44px]"
                  style={{
                    backgroundColor: 'var(--accent-primary)',
                    color: 'var(--accent-ink)',
                  }}
                >
                  {activeVariant && activeVariant.stock > 0
                    ? `Agregar a la bolsa · ${formatCOP(finalPrice * qty)}`
                    : 'Variante agotada'}
                </button>
              </div>

              {/* Add to Therapeutic Recommendation List */}
              {wishlists.length > 0 && (
                <div
                  className="mt-4 p-3.5 rounded-lg border flex flex-wrap items-center gap-2.5"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <select
                    aria-label="Seleccionar lista terapéutica"
                    value={targetListId}
                    onChange={(e) => setTargetListId(e.target.value)}
                    className="flex-1 min-w-[180px] px-2.5 py-2 rounded-md border text-xs min-h-[38px]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    {wishlists.map((wl) => (
                      <option key={wl.id} value={wl.id}>
                        {wl.title}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleAddToWishlist}
                    className="px-3 py-2 rounded-md border text-xs font-medium whitespace-nowrap cursor-pointer min-h-[38px]"
                    style={{
                      backgroundColor: 'var(--bg-surface)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    Guardar en lista
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Clinical & Sensory Technical Sheet */}
        <div
          className="px-6 sm:px-8 py-6 border-t"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-hairline)',
          }}
        >
          <h3 className="font-display text-lg font-bold">
            Especificaciones Sensoriales y Guía Terapéutica
          </h3>

          <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-3.5 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
              <dt className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>Materiales y seguridad</dt>
              <dd className="mt-1" style={{ color: 'var(--text-primary)' }}>{selectedProduct.materials}</dd>
            </div>
            <div className="p-3.5 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
              <dt className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>Peso exacto</dt>
              <dd className="mt-1 font-mono tabular-nums">{formatWeight(selectedProduct.weightGrams)}</dd>
            </div>
            <div className="p-3.5 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
              <dt className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>Nivel de ruido</dt>
              <dd className="mt-1">{NOISE_LABELS[selectedProduct.noiseLevel]}</dd>
            </div>
            <div className="p-3.5 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
              <dt className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>Textura</dt>
              <dd className="mt-1">{TEXTURE_LABELS[selectedProduct.texture]}</dd>
            </div>
            <div className="p-3.5 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
              <dt className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>Resistencia oral</dt>
              <dd className="mt-1">{CHEW_LABELS[selectedProduct.chewResistance]}</dd>
            </div>
            <div className="p-3.5 rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
              <dt className="text-xs font-semibold" style={{ color: 'var(--text-muted)' }}>Sistemas y edades</dt>
              <dd className="mt-1">
                {selectedProduct.sensorySystems.map((s) => SENSORY_SYSTEM_LABELS[s]).join(', ')} ·{' '}
                {selectedProduct.ageRanges.map((a) => AGE_RANGE_LABELS[a]).join(', ')}
              </dd>
            </div>
          </dl>

          <div
            className="mt-4 p-4 rounded-lg border text-sm leading-relaxed"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-secondary)',
            }}
          >
            <p className="font-semibold text-xs mb-1" style={{ color: 'var(--text-primary)' }}>
              Guía de uso con enfoque profesional (Terapia Ocupacional)
            </p>
            <p>{selectedProduct.therapeuticGuide}</p>
          </div>
        </div>

        {/* Verified Contextual Reviews */}
        <div className="px-6 sm:px-8 py-6 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
          <h3 className="font-display text-lg font-bold">
            Reseñas verificadas con contexto ({productReviews.length})
          </h3>

          <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-3">
              {productReviews.length === 0 ? (
                <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
                  Aún no hay reseñas para este producto. Sé la primera familia o profesional en compartir su experiencia.
                </p>
              ) : (
                productReviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-lg border"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-hairline)',
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-sm">{rev.authorName}</span>
                      <span className="inline-flex items-center gap-1 text-xs font-mono tabular-nums">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {rev.rating}/5
                      </span>
                    </div>
                    <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                      {rev.contextTag} {rev.verifiedPurchase ? '· Compra verificada' : ''}
                    </p>
                    <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {rev.comment}
                    </p>
                  </div>
                ))
              )}
            </div>

            {/* Submit Review Form */}
            <form
              onSubmit={handleReviewSubmit}
              className="lg:col-span-5 p-4 rounded-lg border space-y-3 h-fit"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <p className="text-sm font-semibold">Comparte tu experiencia con contexto</p>
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Tu nombre
                </label>
                <input
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Ej. Laura P. o Dra. Camila (T.O.)"
                  className="w-full px-3 py-2 rounded-lg border text-sm"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Calificación
                  </label>
                  <select
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full px-2.5 py-2 rounded-lg border text-sm"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                  >
                    <option value={5}>5 estrellas</option>
                    <option value={4}>4 estrellas</option>
                    <option value={3}>3 estrellas</option>
                    <option value={2}>2 estrellas</option>
                    <option value={1}>1 estrella</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                    Etiqueta de contexto
                  </label>
                  <select
                    value={contextTag}
                    onChange={(e) => setContextTag(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-lg border text-sm"
                    style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                  >
                    <option value="Comprado para niño de 6 años · Uso en casa">Niño 6 años · Casa</option>
                    <option value="Uso: regulación auditiva escolar">Regulación auditiva</option>
                    <option value="Durabilidad alta · Uso diario">Durabilidad alta</option>
                    <option value="Uso adulto · Concentración">Adulto · Concentración</option>
                    <option value="Terapeuta Ocupacional · Consulta">Terapeuta · Consulta</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--text-secondary)' }}>
                  Comentario
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="¿Cómo ayudó este producto en la rutina diaria?"
                  className="w-full px-3 py-2 rounded-lg border text-sm"
                  style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
                />
              </div>

              <button
                type="submit"
                disabled={submittingReview}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold cursor-pointer min-h-[40px]"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-ink)',
                }}
              >
                <Check className="w-4 h-4" />
                <span>{submittingReview ? 'Publicando...' : 'Publicar reseña'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
