import React from 'react';
import { X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export const LegalModal: React.FC = () => {
  const { legalDoc, setLegalDoc } = useStore();

  if (!legalDoc) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
          color: 'var(--text-primary)',
        }}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b" style={{ borderColor: 'var(--border-hairline)' }}>
          <h2 id="legal-modal-title" className="font-display text-xl font-bold">
            {legalDoc === 'habeas'
              ? 'Política de Tratamiento de Datos Personales (Ley 1581 de 2012)'
              : 'Estatuto del Consumidor, Garantía y Derecho de Retracto (Ley 1480 de 2011)'}
          </h2>
          <button
            type="button"
            onClick={() => setLegalDoc(null)}
            aria-label="Cerrar documento legal"
            className="p-2 rounded-lg border cursor-pointer min-h-[40px] min-w-[40px] flex items-center justify-center"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {legalDoc === 'habeas' ? (
            <>
              <p>
                En cumplimiento de la <strong>Ley Estatutaria 1581 de 2012</strong> y el Decreto 1377 de 2013
                de la República de Colombia, <strong>Calma &amp; Sentido S.A.S.</strong> informa que los datos
                personales recolectados durante el registro, compra, suscripción o creación de listas
                terapéuticas serán tratados únicamente para:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>Procesar pedidos, facturación electrónica, despacho nacional y envío de guías de rastreo.</li>
                <li>Personalizar cajas sensoriales por suscripción según perfil sensorial y rango de edad.</li>
                <li>Atender peticiones, quejas, reclamos y solicitudes de garantía legal.</li>
              </ul>
              <p>
                Como titular de los datos puedes conocer, actualizar, rectificar o solicitar la supresión
                de tu información escribiendo a privacidad@calmasentido.co en cualquier momento. No
                compartimos ni vendemos bases de datos a terceros ajenos a la operación logística o pasarela
                de pagos (Wompi Colombia).
              </p>
            </>
          ) : (
            <>
              <p>
                De conformidad con la <strong>Ley 1480 de 2011 (Estatuto del Consumidor)</strong> en Colombia:
              </p>
              <ul className="list-disc pl-5 space-y-1.5">
                <li>
                  <strong>Derecho de Retracto (Art. 47):</strong> En compras no presenciales puedes ejercer
                  el derecho de retracto dentro de los <strong>5 días hábiles</strong> siguientes a la entrega,
                  siempre que los productos de uso oral o contacto directo conserven su sello higiénico intacto.
                </li>
                <li>
                  <strong>Garantía Legal:</strong> Todos los productos sensoriales cuentan con garantía mínima
                  de 90 días calendario por defectos de fabricación, costuras o materiales.
                </li>
                <li>
                  <strong>Reversión del Pago (Decreto 587 de 2016):</strong> Aplica para pagos electrónicos
                  realizados mediante PSE, Bancolombia, Nequi, DaviPlata o tarjetas en casos de fraude,
                  operación no solicitada o producto no entregado.
                </li>
              </ul>
              <p>
                Para radicar peticiones o consultar tus derechos como consumidor, puedes acudir ante la{' '}
                <a
                  href="https://www.sic.gov.co"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline font-medium"
                  style={{ color: 'var(--accent-primary)' }}
                >
                  Superintendencia de Industria y Comercio (www.sic.gov.co)
                </a>
                .
              </p>
            </>
          )}
        </div>

        <div className="mt-6 pt-4 border-t flex justify-end" style={{ borderColor: 'var(--border-hairline)' }}>
          <button
            type="button"
            onClick={() => setLegalDoc(null)}
            className="px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer min-h-[40px]"
            style={{
              backgroundColor: 'var(--accent-primary)',
              color: 'var(--accent-ink)',
            }}
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
};
