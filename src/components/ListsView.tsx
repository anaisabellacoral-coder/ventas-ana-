import React, { useState } from 'react';
import { Copy, Plus, Share2, ShoppingBag } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { WishList } from '../types';
import { formatCOP } from '../utils/format';

export const ListsView: React.FC = () => {
  const {
    products,
    wishlists,
    setWishlists,
    sharedListSlug,
    setSharedListSlug,
    addToCart,
    setSelectedProduct,
    notify,
  } = useStore();

  const [title, setTitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState<WishList['authorRole']>('Terapeuta Ocupacional');
  const [notes, setNotes] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  const toggleProductChoice = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreateList = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !authorName.trim()) return;
    try {
      setCreating(true);
      const res = await fetch('/api/wishlists', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          authorName,
          authorRole,
          notes,
          productIds: selectedIds,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Error al crear la lista');
      setWishlists((prev) => [data as WishList, ...prev]);
      setTitle('');
      setAuthorName('');
      setNotes('');
      setSelectedIds([]);
      notify(`Lista "${(data as WishList).title}" creada y lista para compartir.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al guardar lista.');
    } finally {
      setCreating(false);
    }
  };

  const getShareUrl = (slug: string) => `${window.location.origin}/?lista=${slug}`;

  const handleCopyLink = async (wl: WishList) => {
    const url = getShareUrl(wl.slug);
    try {
      await navigator.clipboard.writeText(url);
      notify('Enlace público copiado al portapapeles.');
    } catch {
      notify(`Enlace: ${url}`);
    }
  };

  const handleWhatsAppShare = (wl: WishList) => {
    const itemsText = wl.productIds
      .map((id) => products.find((p) => p.id === id)?.name)
      .filter(Boolean)
      .map((name) => `• ${name}`)
      .join('\n');
    const text = `Te comparto la lista terapéutica "${wl.title}" (${wl.authorName} - ${wl.authorRole}):\n${itemsText}\n\nVer lista: ${getShareUrl(wl.slug)}`;
    window.location.href = `https://wa.me/?text=${encodeURIComponent(text)}`;
  };

  const handleAddWholeListToCart = (wl: WishList) => {
    let added = 0;
    for (const id of wl.productIds) {
      const prod = products.find((p) => p.id === id);
      const v = prod?.variants.find((vr) => vr.stock > 0);
      if (prod && v) {
        addToCart(prod, v, 1);
        added++;
      }
    }
    if (added > 0) {
      notify(`${added} productos de "${wl.title}" agregados a la bolsa.`);
    }
  };

  const displayedLists = sharedListSlug
    ? wishlists.filter((w) => w.slug === sharedListSlug)
    : wishlists;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="border-b pb-4 flex flex-wrap items-end justify-between gap-4" style={{ borderColor: 'var(--border-hairline)' }}>
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">
            Listas de Deseos y Recomendación Terapéutica
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
            Crea kits personalizados para consulta, colegio o casa y compártelos mediante enlace o WhatsApp.
          </p>
        </div>
        {sharedListSlug && (
          <button
            type="button"
            onClick={() => {
              setSharedListSlug(null);
              window.history.replaceState({}, '', '/');
            }}
            className="px-4 py-2 rounded-lg border text-xs font-medium cursor-pointer"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
          >
            Ver todas las listas
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Create New Recommendation List */}
        <form
          onSubmit={handleCreateList}
          className="lg:col-span-5 p-6 rounded-xl border space-y-4 h-fit"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="font-display text-lg font-bold">Crear nueva lista compartible</h2>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
              Nombre de la lista o kit
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej. Kit Escolar Atención y Calma"
              className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Autor / Profesional
              </label>
              <input
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Ej. Dra. Sofía Pardo"
                className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Rol
              </label>
              <select
                value={authorRole}
                onChange={(e) => setAuthorRole(e.target.value as WishList['authorRole'])}
                className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
              >
                <option value="Terapeuta Ocupacional">Terapeuta Ocupacional</option>
                <option value="Madre / Padre">Madre / Padre</option>
                <option value="Cuidador">Cuidador</option>
                <option value="Usuario">Usuario adulto</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
              Notas clínicas o recomendaciones de uso
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Indicaciones de frecuencia o contexto de uso..."
              className="w-full px-3 py-2 rounded-lg border text-sm"
              style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
            />
          </div>

          <div>
            <p className="text-xs font-semibold mb-2" style={{ color: 'var(--text-secondary)' }}>
              Selecciona herramientas para incluir ({selectedIds.length})
            </p>
            <div className="max-h-52 overflow-y-auto space-y-1.5 pr-1">
              {products.map((p) => (
                <label
                  key={p.id}
                  className="p-2.5 rounded-lg border flex items-center gap-2.5 text-xs cursor-pointer"
                  style={{
                    backgroundColor: selectedIds.includes(p.id)
                      ? 'var(--accent-soft)'
                      : 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(p.id)}
                    onChange={() => toggleProductChoice(p.id)}
                  />
                  <span className="flex-1 truncate font-medium">{p.name}</span>
                  <span className="font-mono tabular-nums">{formatCOP(p.salePrice ?? p.price)}</span>
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={creating}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold cursor-pointer min-h-[42px]"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
          >
            <Plus className="w-4 h-4" />
            <span>{creating ? 'Guardando...' : 'Crear lista compartible'}</span>
          </button>
        </form>

        {/* Saved / Shared Lists */}
        <div className="lg:col-span-7 space-y-5">
          {displayedLists.map((wl) => {
            const listProducts = wl.productIds
              .map((id) => products.find((p) => p.id === id))
              .filter(Boolean);
            const listTotal = listProducts.reduce(
              (acc, p) => acc + (p ? p.salePrice ?? p.price : 0),
              0
            );

            return (
              <article
                key={wl.id}
                className="p-6 rounded-xl border space-y-4"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {wl.authorRole} · {wl.authorName}
                    </p>
                    <h3 className="font-display text-lg font-bold mt-0.5">{wl.title}</h3>
                  </div>
                  <span className="font-mono text-sm font-bold tabular-nums">
                    Total kit: {formatCOP(listTotal)}
                  </span>
                </div>

                {wl.notes && (
                  <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                    {wl.notes}
                  </p>
                )}

                <div className="space-y-2">
                  {listProducts.map((prod) =>
                    prod ? (
                      <div
                        key={prod.id}
                        className="px-3.5 py-2.5 rounded-lg border flex items-center justify-between gap-3 text-sm"
                        style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                      >
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(prod)}
                          className="text-left font-medium hover:underline cursor-pointer"
                        >
                          {prod.name}
                        </button>
                        <span className="font-mono text-xs tabular-nums shrink-0">
                          {formatCOP(prod.salePrice ?? prod.price)}
                        </span>
                      </div>
                    ) : null
                  )}
                </div>

                <div className="pt-3 border-t flex flex-wrap items-center gap-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
                  <button
                    type="button"
                    onClick={() => handleAddWholeListToCart(wl)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold cursor-pointer min-h-[38px]"
                    style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Agregar kit completo a la bolsa</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleCopyLink(wl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer min-h-[38px]"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copiar enlace</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleWhatsAppShare(wl)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer min-h-[38px]"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Compartir por WhatsApp</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
