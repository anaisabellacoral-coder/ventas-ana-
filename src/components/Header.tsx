import React from 'react';
import { ShoppingBag, Menu, X } from 'lucide-react';
import { ActiveView, useStore } from '../context/StoreContext';

export const Header: React.FC = () => {
  const {
    calmMode,
    setCalmMode,
    activeView,
    setActiveView,
    cart,
    setCartOpen,
  } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const navItems: { id: ActiveView; label: string }[] = [
    { id: 'storefront', label: 'Catálogo' },
    { id: 'subscriptions', label: 'Suscripciones' },
    { id: 'lists', label: 'Listas' },
    { id: 'about', label: 'Enfoque' },
    { id: 'admin', label: 'Admin' },
  ];

  const handleNavigate = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: calmMode ? 'auto' : 'smooth' });
  };

  return (
    <div className="no-print">
      <header
        className="border-b"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line wordmark */}
          <button
            type="button"
            onClick={() => handleNavigate('storefront')}
            className="font-display text-lg sm:text-xl font-bold tracking-tight whitespace-nowrap shrink-0 text-left cursor-pointer"
            style={{ color: 'var(--text-primary)' }}
          >
            Calma &amp; Sentido
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className="py-1.5 whitespace-nowrap shrink-0 cursor-pointer border-b-2 transition-colors"
                  style={{
                    color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                    borderColor: isActive ? 'var(--accent-primary)' : 'transparent',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              aria-label={`Abrir bolsa de compras con ${cartCount} productos`}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
              style={{
                backgroundColor: 'var(--accent-primary)',
                color: 'var(--accent-ink)',
              }}
            >
              <ShoppingBag className="w-4 h-4 shrink-0" />
              <span className="tabular-nums">Bolsa ({cartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
              aria-expanded={mobileMenuOpen}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border cursor-pointer"
              style={{
                borderColor: 'var(--border-hairline)',
                color: 'var(--text-primary)',
              }}
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile menu drawer */}
        {mobileMenuOpen && (
          <nav
            aria-label="Navegación móvil"
            className="md:hidden border-t px-4 py-3 flex flex-col gap-1"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            {navItems.map((item) => {
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium min-h-[44px] cursor-pointer"
                  style={{
                    backgroundColor: isActive ? 'var(--accent-soft)' : 'transparent',
                    color: 'var(--text-primary)',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        )}
      </header>

      {/* Sensory Accessibility Toolbar (Modo Estándar vs Modo Baja Estimulación / Calma) */}
      <div
        className="border-b"
        style={{
          backgroundColor: 'var(--bg-subtle)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
          <div className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
            <span>Accesibilidad sensorial:</span>
            <span className="hidden sm:inline" style={{ color: 'var(--text-muted)' }}>
              {calmMode
                ? 'Modo Calma activo (sin animaciones ni saturación visual)'
                : 'Modo Estándar (contraste equilibrado WCAG AA)'}
            </span>
          </div>

          <div
            role="group"
            aria-label="Selector de modo sensorial"
            className="inline-flex items-center p-1 rounded-lg border"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-hairline)',
            }}
          >
            <button
              type="button"
              onClick={() => setCalmMode(false)}
              aria-pressed={!calmMode}
              className="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer min-h-[32px]"
              style={{
                backgroundColor: !calmMode ? 'var(--accent-primary)' : 'transparent',
                color: !calmMode ? 'var(--accent-ink)' : 'var(--text-secondary)',
              }}
            >
              Modo Estándar
            </button>
            <button
              type="button"
              onClick={() => setCalmMode(true)}
              aria-pressed={calmMode}
              className="px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer min-h-[32px]"
              style={{
                backgroundColor: calmMode ? 'var(--accent-primary)' : 'transparent',
                color: calmMode ? 'var(--accent-ink)' : 'var(--text-secondary)',
              }}
            >
              Modo Calma (Baja Estimulación)
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
