import React, { useState } from 'react';
import {
  AGE_RANGE_LABELS,
  COLOMBIA_CITIES,
  SENSORY_SYSTEM_LABELS,
} from '../data/colombia';
import { useStore } from '../context/StoreContext';
import { AgeRange, SensoryProfile, SensorySystem, Subscription } from '../types';
import { formatCOP } from '../utils/format';
import { ProductIllustration } from './ProductIllustration';

export const SubscriptionsView: React.FC = () => {
  const { calmMode, subscriptions, setSubscriptions, notify } = useStore();

  const [cadence, setCadence] = useState<'mensual' | 'bimestral'>('mensual');
  const [sensoryProfile, setSensoryProfile] = useState<SensoryProfile | 'mixto'>('hipersensibilidad');
  const [ageRange, setAgeRange] = useState<AgeRange>('6-12');
  const [primarySystem, setPrimarySystem] = useState<SensorySystem>('tactil');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cityIndex, setCityIndex] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const selectedCity = COLOMBIA_CITIES[cityIndex] ?? COLOMBIA_CITIES[0];
  const price = cadence === 'mensual' ? 149000 : 135000;

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const res = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          cadence,
          sensoryProfile,
          ageRange,
          primarySystem,
          customerName,
          customerEmail,
          customerPhone,
          department: selectedCity.department,
          municipality: selectedCity.municipality,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'No se pudo crear la suscripción.');
      setSubscriptions((prev) => [data as Subscription, ...prev]);
      setCustomerName('');
      setCustomerEmail('');
      setCustomerPhone('');
      notify(`Suscripción ${(data as Subscription).code} activada con éxito.`);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Error al suscribirse.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateSub = async (id: string, updates: Partial<Subscription>, message: string) => {
    try {
      const res = await fetch(`/api/subscriptions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error('Error al actualizar');
      const updated = (await res.json()) as Subscription;
      setSubscriptions((prev) => prev.map((s) => (s.id === id ? updated : s)));
      notify(message);
    } catch {
      notify('No pudimos actualizar tu suscripción.');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Header & Box Configurator */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}>
          <div className="aspect-[4/3] w-full">
            <ProductIllustration illustrationKey="sensory_box" calmMode={calmMode} />
          </div>
          <div className="p-6 space-y-3">
            <h1 className="font-display text-2xl font-bold">
              Cajas Sensoriales por Suscripción
            </h1>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Recibe cada mes o cada dos meses una caja curada por terapeutas ocupacionales con 3 a 4
              herramientas adaptadas al perfil sensorial y edad de quien la usa, con guía práctica
              impresa.
            </p>
            <ul className="text-xs space-y-1.5 pt-2" style={{ color: 'var(--text-muted)' }}>
              <li>· Envío nacional incluido en Colombia</li>
              <li>· Sin permanencia: pausa, ajusta la edad o cancela en un clic</li>
              <li>· Cobro automático seguro mediante tokenización Wompi</li>
            </ul>
          </div>
        </div>

        <form
          onSubmit={handleSubscribe}
          className="lg:col-span-7 p-6 sm:p-8 rounded-xl border space-y-5"
          style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
        >
          <h2 className="font-display text-xl font-bold">Configura tu caja personalizada</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCadence('mensual')}
              className="p-4 rounded-xl border text-left cursor-pointer"
              style={{
                backgroundColor: cadence === 'mensual' ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                borderColor: cadence === 'mensual' ? 'var(--accent-primary)' : 'var(--border-hairline)',
              }}
            >
              <p className="font-semibold text-sm">Plan Mensual</p>
              <p className="font-mono text-lg font-bold mt-1 tabular-nums">{formatCOP(149000)} / mes</p>
            </button>
            <button
              type="button"
              onClick={() => setCadence('bimestral')}
              className="p-4 rounded-xl border text-left cursor-pointer"
              style={{
                backgroundColor: cadence === 'bimestral' ? 'var(--accent-soft)' : 'var(--bg-canvas)',
                borderColor: cadence === 'bimestral' ? 'var(--accent-primary)' : 'var(--border-hairline)',
              }}
            >
              <p className="font-semibold text-sm">Plan Bimestral (Cada 2 meses)</p>
              <p className="font-mono text-lg font-bold mt-1 tabular-nums">{formatCOP(135000)} / entrega</p>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Perfil sensorial
              </label>
              <select
                value={sensoryProfile}
                onChange={(e) => setSensoryProfile(e.target.value as SensoryProfile | 'mixto')}
                className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
              >
                <option value="hipersensibilidad">Hipersensibilidad (Calma)</option>
                <option value="hiposensibilidad">Hiposensibilidad (Buscador)</option>
                <option value="mixto">Perfil Mixto</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Rango de edad
              </label>
              <select
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value as AgeRange)}
                className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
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
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Sistema prioritario
              </label>
              <select
                value={primarySystem}
                onChange={(e) => setPrimarySystem(e.target.value as SensorySystem)}
                className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
              >
                {Object.entries(SENSORY_SYSTEM_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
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
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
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
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Celular WhatsApp
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border text-sm font-mono min-h-[40px]"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1" style={{ color: 'var(--text-secondary)' }}>
                Ciudad de entrega
              </label>
              <select
                value={cityIndex}
                onChange={(e) => setCityIndex(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-lg border text-sm min-h-[40px]"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
              >
                {COLOMBIA_CITIES.map((c, idx) => (
                  <option key={`${c.department}-${c.municipality}`} value={idx}>
                    {c.municipality} ({c.department})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-lg text-sm font-semibold cursor-pointer min-h-[44px]"
            style={{ backgroundColor: 'var(--accent-primary)', color: 'var(--accent-ink)' }}
          >
            {submitting
              ? 'Activando suscripción...'
              : `Activar suscripción ${cadence} · ${formatCOP(price)}`}
          </button>
        </form>
      </section>

      {/* Customer Self-Service Management */}
      <section className="space-y-4">
        <div className="border-b pb-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <h2 className="font-display text-xl font-bold">Gestión de suscripciones del cliente</h2>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Pausa, ajusta el rango de edad o cancela tu caja recurrente en cualquier momento.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {subscriptions.map((sub) => (
            <div
              key={sub.id}
              className="p-5 rounded-xl border space-y-4"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                    {sub.code} · {sub.municipality}
                  </p>
                  <h3 className="font-display font-bold text-base mt-0.5">{sub.customerName}</h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--text-secondary)' }}>
                    Plan {sub.cadence} · {formatCOP(sub.price)} · Próxima entrega: {sub.nextBillingDate}
                  </p>
                </div>
                <span className="text-xs font-semibold capitalize" style={{ color: 'var(--text-primary)' }}>
                  Estado: {sub.status}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block mb-1" style={{ color: 'var(--text-muted)' }}>
                    Rango de edad
                  </label>
                  <select
                    value={sub.ageRange}
                    disabled={sub.status === 'cancelada'}
                    onChange={(e) =>
                      handleUpdateSub(
                        sub.id,
                        { ageRange: e.target.value as AgeRange },
                        'Rango de edad actualizado.'
                      )
                    }
                    className="w-full px-2.5 py-2 rounded-lg border"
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
                  <label className="block mb-1" style={{ color: 'var(--text-muted)' }}>
                    Sistema principal
                  </label>
                  <select
                    value={sub.primarySystem}
                    disabled={sub.status === 'cancelada'}
                    onChange={(e) =>
                      handleUpdateSub(
                        sub.id,
                        { primarySystem: e.target.value as SensorySystem },
                        'Sistema sensorial actualizado.'
                      )
                    }
                    className="w-full px-2.5 py-2 rounded-lg border"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                  >
                    {Object.entries(SENSORY_SYSTEM_LABELS).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {sub.status !== 'cancelada' && (
                <div className="flex flex-wrap gap-2.5 pt-2 border-t" style={{ borderColor: 'var(--border-hairline)' }}>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateSub(
                        sub.id,
                        { status: sub.status === 'activa' ? 'pausada' : 'activa' },
                        sub.status === 'activa' ? 'Suscripción pausada.' : 'Suscripción reactivada.'
                      )
                    }
                    className="px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer min-h-[36px]"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-hairline)' }}
                  >
                    {sub.status === 'activa' ? 'Pausar suscripción' : 'Reanudar suscripción'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateSub(sub.id, { status: 'cancelada' }, 'Suscripción cancelada.')
                    }
                    className="px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer min-h-[36px]"
                    style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
