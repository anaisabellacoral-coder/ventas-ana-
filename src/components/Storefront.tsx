import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import {
  AGE_RANGE_LABELS,
  GOAL_LABELS,
  NOISE_LABELS,
  SENSORY_PROFILE_LABELS,
  SENSORY_SYSTEM_LABELS,
} from '../data/colombia';
import { useStore } from '../context/StoreContext';
import {
  AgeRange,
  Product,
  SensoryProfile,
  SensorySystem,
  TherapeuticGoal,
} from '../types';
import { formatCOP, fuzzyMatchesQuery } from '../utils/format';
import { ProductIllustration } from './ProductIllustration';

export const Storefront: React.FC = () => {
  const {
    calmMode,
    products,
    reviews,
    loading,
    error,
    refreshData,
    setSelectedProduct,
    addToCart,
    setActiveView,
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [profileFilter, setProfileFilter] = useState<SensoryProfile | 'all'>('all');
  const [systemFilter, setSystemFilter] = useState<SensorySystem | 'all'>('all');
  const [ageFilter, setAgeFilter] = useState<AgeRange | 'all'>('all');
  const [goalFilter, setGoalFilter] = useState<TherapeuticGoal | 'all'>('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [maxPrice, setMaxPrice] = useState<number>(400000);
  const [filtersExpanded, setFiltersExpanded] = useState(true);

  const predictiveSuggestions = useMemo(() => {
    const q = searchQuery.trim();
    if (q.length < 2) return [];
    return products
      .filter((p) =>
        fuzzyMatchesQuery(q, [
          p.name,
          p.category,
          p.shortDescription,
          p.materials,
          ...p.sensorySystems.map((s) => SENSORY_SYSTEM_LABELS[s]),
        ])
      )
      .slice(0, 5);
  }, [products, searchQuery]);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const effectivePrice = product.salePrice ?? product.price;
      if (effectivePrice > maxPrice) return false;

      const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
      if (onlyAvailable && totalStock <= 0) return false;

      if (profileFilter !== 'all' && !product.sensoryProfiles.includes(profileFilter)) {
        return false;
      }
      if (systemFilter !== 'all' && !product.sensorySystems.includes(systemFilter)) {
        return false;
      }
      if (ageFilter !== 'all' && !product.ageRanges.includes(ageFilter)) {
        return false;
      }
      if (goalFilter !== 'all' && !product.goals.includes(goalFilter)) {
        return false;
      }

      if (searchQuery.trim() !== '') {
        const matches = fuzzyMatchesQuery(searchQuery, [
          product.name,
          product.sku,
          product.category,
          product.shortDescription,
          product.longDescription,
          product.materials,
          ...product.sensorySystems.map((s) => SENSORY_SYSTEM_LABELS[s]),
          ...product.goals.map((g) => GOAL_LABELS[g]),
        ]);
        if (!matches) return false;
      }

      return true;
    });
  }, [
    products,
    maxPrice,
    onlyAvailable,
    profileFilter,
    systemFilter,
    ageFilter,
    goalFilter,
    searchQuery,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setProfileFilter('all');
    setSystemFilter('all');
    setAgeFilter('all');
    setGoalFilter('all');
    setOnlyAvailable(false);
    setMaxPrice(400000);
  };

  const getProductRating = (productId: string) => {
    const list = reviews.filter((r) => r.productId === productId);
    if (!list.length) return null;
    const avg = list.reduce((a, b) => a + b.rating, 0) / list.length;
    return { avg: avg.toFixed(1), count: list.length };
  };

  const scrollToCatalog = () => {
    const el = document.getElementById('catalogo-sensorial');
    if (el) {
      el.scrollIntoView({ behavior: calmMode ? 'auto' : 'smooth' });
    }
  };

  const handleQuickAdd = (product: Product) => {
    const firstAvailable = product.variants.find((v) => v.stock > 0) ?? product.variants[0];
    if (firstAvailable) {
      addToCart(product, firstAvailable, 1);
    }
  };

  return (
    <div>
      {/* Hero Section: Calm, predictable split layout */}
      <section
        className="border-b"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-xs sm:text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              Tienda neuroafirmativa en Colombia · Envío nacional y pagos locales
            </p>
            <h1
              className="mt-3 font-display font-bold tracking-tight leading-tight text-balance"
              style={{
                fontSize: 'clamp(2rem, 3.6vw, 3.25rem)',
                color: 'var(--text-primary)',
              }}
            >
              Herramientas sensoriales pensadas para el bienestar y la calma diaria
            </h1>
            <p
              className="mt-4 text-base sm:text-lg max-w-2xl leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              Catálogo con especificaciones clínicas transparentes —materiales certificados, nivel
              de ruido, textura y peso exacto— para familias, adultos autistas y terapeutas en
              Colombia.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="px-6 py-3 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                style={{
                  backgroundColor: 'var(--accent-primary)',
                  color: 'var(--accent-ink)',
                }}
              >
                Explorar catálogo sensorial
              </button>
              <button
                type="button"
                onClick={() => setActiveView('subscriptions')}
                className="px-5 py-3 rounded-lg text-sm font-medium border whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                style={{
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                  backgroundColor: 'var(--bg-canvas)',
                }}
              >
                Conocer cajas por suscripción
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div
              className="h-full min-h-[260px] rounded-xl border overflow-hidden flex flex-col justify-between"
              style={{
                backgroundColor: 'var(--bg-subtle)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <ProductIllustration
                  illustrationKey="weighted_blanket"
                  calmMode={calmMode}
                  className="w-full h-full object-cover"
                />
              </div>
              <div
                className="p-4 border-t flex items-center justify-between gap-4 text-xs"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-secondary)',
                }}
              >
                <span>Regulación Propioceptiva · Silencioso</span>
                <span className="font-mono tabular-nums font-medium" style={{ color: 'var(--text-primary)' }}>
                  Envío gratis desde $ 280.000
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog & Clinical Filtering Workbench */}
      <section id="catalogo-sensorial" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
              Catálogo con filtrado clínico y sensorial
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Filtra por perfil, sistema sensorial, rango de edad u objetivo terapéutico.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setFiltersExpanded((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border text-sm font-medium whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
              color: 'var(--text-primary)',
            }}
          >
            <SlidersHorizontal className="w-4 h-4" />
            <span>{filtersExpanded ? 'Ocultar filtros' : 'Mostrar filtros'}</span>
          </button>
        </div>

        {/* Predictive Typo-Tolerant Search Bar */}
        <div className="mt-6 relative">
          <label htmlFor="sensory-search" className="sr-only">
            Buscar productos sensoriales
          </label>
          <div
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <Search className="w-5 h-5 shrink-0" style={{ color: 'var(--text-muted)' }} />
            <input
              id="sensory-search"
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 180)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Busca por necesidad o producto (ej. cobija peso, auditivo, silicona, calma)..."
              className="w-full bg-transparent text-sm sm:text-base focus:outline-none min-h-[36px]"
              style={{ color: 'var(--text-primary)' }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Limpiar búsqueda"
                className="p-1.5 rounded-md cursor-pointer"
                style={{ color: 'var(--text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Predictive suggestions dropdown (only while typing & not interrupting in calm mode with flashy overlays) */}
          {searchFocused && predictiveSuggestions.length > 0 && (
            <div
              className="absolute left-0 right-0 mt-1.5 z-20 rounded-xl border overflow-hidden"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              {predictiveSuggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onMouseDown={() => {
                    setSelectedProduct(item);
                    setSearchFocused(false);
                  }}
                  className="w-full px-4 py-3 text-left flex items-center justify-between gap-4 border-b last:border-b-0 hover:opacity-90 cursor-pointer"
                  style={{
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <div>
                    <p className="text-sm font-semibold">{item.name}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                      {item.category} · {NOISE_LABELS[item.noiseLevel]}
                    </p>
                  </div>
                  <span className="font-mono text-sm font-semibold tabular-nums shrink-0">
                    {formatCOP(item.salePrice ?? item.price)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Multi-Criteria Clinical Filter Panel */}
        {filtersExpanded && (
          <div
            className="mt-4 p-5 rounded-xl border space-y-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label
                  htmlFor="filter-profile"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Perfil Sensorial
                </label>
                <select
                  id="filter-profile"
                  value={profileFilter}
                  onChange={(e) => setProfileFilter(e.target.value as SensoryProfile | 'all')}
                  className="w-full px-3 py-2.5 rounded-lg border text-sm min-h-[42px]"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">Todos los perfiles</option>
                  {Object.entries(SENSORY_PROFILE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-system"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Sistema Sensorial
                </label>
                <select
                  id="filter-system"
                  value={systemFilter}
                  onChange={(e) => setSystemFilter(e.target.value as SensorySystem | 'all')}
                  className="w-full px-3 py-2.5 rounded-lg border text-sm min-h-[42px]"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">Todos los sistemas</option>
                  {Object.entries(SENSORY_SYSTEM_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-age"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Rango de Edad
                </label>
                <select
                  id="filter-age"
                  value={ageFilter}
                  onChange={(e) => setAgeFilter(e.target.value as AgeRange | 'all')}
                  className="w-full px-3 py-2.5 rounded-lg border text-sm min-h-[42px]"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">Todas las edades</option>
                  {Object.entries(AGE_RANGE_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="filter-goal"
                  className="block text-xs font-semibold mb-1.5"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  Habilidad / Objetivo
                </label>
                <select
                  id="filter-goal"
                  value={goalFilter}
                  onChange={(e) => setGoalFilter(e.target.value as TherapeuticGoal | 'all')}
                  className="w-full px-3 py-2.5 rounded-lg border text-sm min-h-[42px]"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-hairline)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <option value="all">Todos los objetivos</option>
                  {Object.entries(GOAL_LABELS).map(([val, label]) => (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div
              className="pt-4 border-t flex flex-wrap items-center justify-between gap-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-3">
                  <label htmlFor="price-range" className="text-xs font-semibold" style={{ color: 'var(--text-secondary)' }}>
                    Precio máximo:
                  </label>
                  <input
                    id="price-range"
                    type="range"
                    min={40000}
                    max={400000}
                    step={10000}
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(Number(e.target.value))}
                    className="w-36 accent-current cursor-pointer"
                    style={{ color: 'var(--accent-primary)' }}
                  />
                  <span className="font-mono text-xs font-semibold tabular-nums" style={{ color: 'var(--text-primary)' }}>
                    {formatCOP(maxPrice)}
                  </span>
                </div>

                <label className="inline-flex items-center gap-2 text-xs sm:text-sm cursor-pointer min-h-[36px]">
                  <input
                    type="checkbox"
                    checked={onlyAvailable}
                    onChange={(e) => setOnlyAvailable(e.target.checked)}
                    className="w-4 h-4 rounded"
                  />
                  <span style={{ color: 'var(--text-secondary)' }}>Solo disponibles en bodega</span>
                </label>
              </div>

              <div className="flex items-center gap-4 text-xs">
                <span className="tabular-nums" style={{ color: 'var(--text-muted)' }}>
                  {filteredProducts.length} {filteredProducts.length === 1 ? 'producto' : 'productos'}
                </span>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="underline font-medium cursor-pointer"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Restablecer filtros
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading, Error, Empty, or Product Grid */}
        {loading ? (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="rounded-xl border p-4 h-[380px]"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                }}
              >
                <div className="aspect-[4/3] rounded-lg" style={{ backgroundColor: 'var(--bg-subtle)' }} />
                <div className="mt-4 h-4 w-2/3 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
                <div className="mt-2 h-4 w-1/3 rounded" style={{ backgroundColor: 'var(--bg-subtle)' }} />
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            className="mt-8 p-8 rounded-xl border text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
              {error}
            </p>
            <button
              type="button"
              onClick={refreshData}
              className="mt-4 px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
              }}
            >
              Reintentar
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div
            className="mt-8 p-10 rounded-xl border text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <p className="font-display text-lg font-semibold" style={{ color: 'var(--text-primary)' }}>
              No encontramos herramientas con esa combinación de filtros
            </p>
            <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
              Prueba ampliar el rango de edad o restablecer los filtros sensoriales.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-5 px-5 py-2.5 rounded-lg text-sm font-semibold cursor-pointer min-h-[42px]"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
              }}
            >
              Ver todo el catálogo
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {filteredProducts.map((product) => {
              const totalStock = product.variants.reduce((acc, v) => acc + v.stock, 0);
              const rating = getProductRating(product.id);
              const effectivePrice = product.salePrice ?? product.price;
              const ageSummary = product.ageRanges.map((a) => AGE_RANGE_LABELS[a]).slice(0, 2).join(', ');

              return (
                <article
                  key={product.id}
                  className="rounded-xl border flex flex-col overflow-hidden"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProduct(product)}
                    className="aspect-[4/3] w-full overflow-hidden text-left cursor-pointer"
                    style={{ backgroundColor: 'var(--bg-subtle)' }}
                  >
                    <ProductIllustration
                      illustrationKey={product.illustrationKey}
                      calmMode={calmMode}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div>
                      {/* Zero-pill quiet metadata line */}
                      <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span>{product.category}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{NOISE_LABELS[product.noiseLevel]}</span>
                        <span aria-hidden="true"> · </span>
                        <span>{ageSummary}</span>
                      </p>

                      <h3 className="mt-2 font-display text-base font-semibold leading-snug">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="text-left hover:underline cursor-pointer"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {product.name}
                        </button>
                      </h3>

                      <p
                        className="mt-1.5 text-sm line-clamp-2"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {product.shortDescription}
                      </p>
                    </div>

                    <div className="mt-5 pt-4 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                      <div className="flex items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-2">
                          <span
                            className="font-mono text-base font-semibold tabular-nums"
                            style={{ color: 'var(--text-primary)' }}
                          >
                            {formatCOP(effectivePrice)}
                          </span>
                          {product.salePrice && (
                            <span
                              className="font-mono text-xs line-through tabular-nums"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              {formatCOP(product.price)}
                            </span>
                          )}
                        </div>

                        <span className="text-xs tabular-nums" style={{ color: 'var(--text-muted)' }}>
                          {totalStock > 0
                            ? rating
                              ? `${rating.avg} ★ (${rating.count})`
                              : `${totalStock} disp.`
                            : 'Agotado'}
                        </span>
                      </div>

                      <div className="mt-4 grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setSelectedProduct(product)}
                          className="px-3 py-2 rounded-lg border text-xs sm:text-sm font-medium whitespace-nowrap cursor-pointer min-h-[40px]"
                          style={{
                            borderColor: 'var(--border-hairline)',
                            color: 'var(--text-primary)',
                            backgroundColor: 'var(--bg-canvas)',
                          }}
                        >
                          Ficha clínica
                        </button>
                        <button
                          type="button"
                          disabled={totalStock <= 0}
                          onClick={() => handleQuickAdd(product)}
                          className="px-3 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap cursor-pointer disabled:opacity-45 min-h-[40px]"
                          style={{
                            backgroundColor: 'var(--accent-primary)',
                            color: 'var(--accent-ink)',
                          }}
                        >
                          {totalStock > 0 ? '+ A la bolsa' : 'Sin stock'}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
