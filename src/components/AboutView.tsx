import React from 'react';
import { useStore } from '../context/StoreContext';

export const AboutView: React.FC = () => {
  const { setActiveView, setCalmMode, calmMode } = useStore();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <section className="space-y-4 border-b pb-8" style={{ borderColor: 'var(--border-hairline)' }}>
        <p className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>
          Enfoque Neuroafirmativo · Diseño Accesible WCAG 2.1 AA
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-bold leading-tight text-balance">
          Diseñamos una tienda tranquila para respetar tu procesamiento sensorial
        </h1>
        <p className="text-base leading-relaxed max-w-3xl" style={{ color: 'var(--text-secondary)' }}>
          Comprar herramientas sensoriales no debería ser una experiencia abrumadora. Por eso
          eliminamos los temporizadores de urgencia agresivos, las ventanas emergentes inesperadas
          y los videos con audio automático.
        </p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div
          className="p-6 rounded-xl border space-y-2.5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="font-display text-lg font-bold">01. Modo Baja Estimulación (Calma)</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Desde la barra superior puedes activar el Modo Calma en cualquier momento. Esta opción
            cambia la paleta a tonos neutros monocromáticos, desactiva por completo animaciones y
            transiciones y reduce la densidad visual.
          </p>
          <button
            type="button"
            onClick={() => setCalmMode(!calmMode)}
            className="mt-2 px-4 py-2 rounded-lg border text-xs font-semibold cursor-pointer min-h-[38px]"
            style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
          >
            {calmMode ? 'Volver a Modo Estándar' : 'Probar Modo Calma ahora'}
          </button>
        </div>

        <div
          className="p-6 rounded-xl border space-y-2.5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="font-display text-lg font-bold">02. Transparencia Clínica y Materiales</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Cada ficha especifica el peso exacto en gramos o kilogramos, nivel real de ruido
            (silencioso, suave o sonoro), textura, resistencia oral y materiales certificados libres
            de BPA, ftalatos y látex.
          </p>
        </div>

        <div
          className="p-6 rounded-xl border space-y-2.5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="font-display text-lg font-bold">03. Acompañamiento Profesional</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Terapeutas ocupacionales, fonoaudiólogos y psicólogos en Colombia pueden armar listas
            de recomendación personalizadas y compartirlas directamente con sus familias por enlace
            público o WhatsApp.
          </p>
        </div>

        <div
          className="p-6 rounded-xl border space-y-2.5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="font-display text-lg font-bold">04. Cobertura y Pagos en Colombia</h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Integramos pagos locales mediante Wompi (Bancolombia, Nequi, PSE, DaviPlata y Nu) junto
            con tarifas calculadas para Servientrega, Coordinadora, Inter Rapidísimo y Envía.
          </p>
        </div>
      </section>

      <div className="pt-2">
        <button
          type="button"
          onClick={() => setActiveView('storefront')}
          className="px-6 py-3 rounded-lg text-sm font-semibold cursor-pointer min-h-[44px]"
          style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
        >
          Explorar el catálogo sensorial
        </button>
      </div>
    </div>
  );
};
