import React from 'react';
import { useStore } from '../context/StoreContext';

export const Footer: React.FC = () => {
  const { setActiveView, setLegalDoc } = useStore();

  return (
    <footer
      className="no-print border-t mt-16"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-hairline)',
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <p className="font-display font-bold text-base" style={{ color: 'var(--text-primary)' }}>
            Calma &amp; Sentido Colombia
          </p>
          <p className="mt-2 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Herramientas sensoriales y terapéuticas diseñadas con enfoque neuroafirmativo para
            familias, adultos autistas y profesionales de la salud en toda Colombia.
          </p>
          <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
            Despachos desde Bogotá D.C. a todo el territorio nacional · Moneda: Pesos Colombianos (COP)
          </p>
        </div>

        <div>
          <p className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
            Navegación
          </p>
          <ul className="mt-3 space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <li>
              <button
                type="button"
                onClick={() => setActiveView('storefront')}
                className="hover:underline cursor-pointer"
              >
                Catálogo sensorial
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveView('subscriptions')}
                className="hover:underline cursor-pointer"
              >
                Cajas sensoriales por suscripción
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveView('lists')}
                className="hover:underline cursor-pointer"
              >
                Listas de recomendación terapéutica
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setActiveView('about')}
                className="hover:underline cursor-pointer"
              >
                Criterios clínicos y materiales
              </button>
            </li>
          </ul>
        </div>

        <div>
          <p className="font-display font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>
            Cumplimiento Legal (Colombia)
          </p>
          <ul className="mt-3 space-y-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
            <li>
              <button
                type="button"
                onClick={() => setLegalDoc('habeas')}
                className="hover:underline cursor-pointer text-left"
              >
                Política de Habeas Data (Ley 1581 de 2012)
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => setLegalDoc('consumer')}
                className="hover:underline cursor-pointer text-left"
              >
                Términos, Garantía y Derecho de Retracto (Ley 1480 de 2011)
              </button>
            </li>
            <li>
              <a
                href="https://www.sic.gov.co"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:underline"
              >
                Superintendencia de Industria y Comercio (SIC)
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="border-t py-4 px-4 sm:px-6 lg:px-8 text-xs text-center"
        style={{
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-muted)',
        }}
      >
        © 2026 Calma &amp; Sentido S.A.S. — Bogotá, Colombia · Accesibilidad WCAG 2.1 AA
      </div>
    </footer>
  );
};
