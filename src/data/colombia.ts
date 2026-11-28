import {
  AgeRange,
  ChewResistance,
  CityCodRule,
  NoiseLevel,
  OrderStatus,
  PaymentMethod,
  SensoryProfile,
  SensorySystem,
  TextureType,
  TherapeuticGoal,
} from '../types';

export const FREE_SHIPPING_THRESHOLD_COP = 280000;

export const COLOMBIA_CITIES: CityCodRule[] = [
  { department: 'Bogotá D.C.', municipality: 'Bogotá D.C.', zone: 'central', codEnabled: true },
  { department: 'Cundinamarca', municipality: 'Chía', zone: 'central', codEnabled: true },
  { department: 'Cundinamarca', municipality: 'Soacha', zone: 'central', codEnabled: true },
  { department: 'Cundinamarca', municipality: 'Zipaquirá', zone: 'central', codEnabled: false },
  { department: 'Antioquia', municipality: 'Medellín', zone: 'central', codEnabled: true },
  { department: 'Antioquia', municipality: 'Envigado', zone: 'central', codEnabled: true },
  { department: 'Antioquia', municipality: 'Rionegro', zone: 'regional', codEnabled: false },
  { department: 'Valle del Cauca', municipality: 'Cali', zone: 'central', codEnabled: true },
  { department: 'Valle del Cauca', municipality: 'Palmira', zone: 'regional', codEnabled: false },
  { department: 'Atlántico', municipality: 'Barranquilla', zone: 'regional', codEnabled: true },
  { department: 'Santander', municipality: 'Bucaramanga', zone: 'regional', codEnabled: true },
  { department: 'Bolívar', municipality: 'Cartagena', zone: 'regional', codEnabled: false },
  { department: 'Risaralda', municipality: 'Pereira', zone: 'regional', codEnabled: true },
  { department: 'Caldas', municipality: 'Manizales', zone: 'regional', codEnabled: false },
  { department: 'Quindío', municipality: 'Armenia', zone: 'regional', codEnabled: false },
  { department: 'Boyacá', municipality: 'Tunja', zone: 'regional', codEnabled: false },
  { department: 'Tolima', municipality: 'Ibagué', zone: 'regional', codEnabled: false },
  { department: 'Meta', municipality: 'Villavicencio', zone: 'regional', codEnabled: false },
  { department: 'Nariño', municipality: 'Pasto', zone: 'especial', codEnabled: false },
  { department: 'Norte de Santander', municipality: 'Cúcuta', zone: 'especial', codEnabled: false },
];

export const SENSORY_PROFILE_LABELS: Record<SensoryProfile, string> = {
  hiposensibilidad: 'Hiposensibilidad (Buscadores sensoriales)',
  hipersensibilidad: 'Hipersensibilidad (Evitadores / Regulación)',
};

export const SENSORY_SYSTEM_LABELS: Record<SensorySystem, string> = {
  tactil: 'Táctil',
  propioceptivo: 'Propioceptivo (Peso / Presión)',
  vestibular: 'Vestibular (Movimiento / Equilibrio)',
  auditivo: 'Auditivo',
  visual: 'Visual',
  oral: 'Oral / Masticable',
};

export const AGE_RANGE_LABELS: Record<AgeRange, string> = {
  '0-2': '0–2 años',
  '3-5': '3–5 años',
  '6-12': '6–12 años',
  adolescentes: 'Adolescentes',
  adultos: 'Adultos',
};

export const GOAL_LABELS: Record<TherapeuticGoal, string> = {
  motricidad_fina: 'Motricidad fina',
  concentracion: 'Concentración',
  calma_ansiedad: 'Calma / Ansiedad',
  comunicacion: 'Comunicación',
  transicion_rutinas: 'Transición de rutinas',
};

export const NOISE_LABELS: Record<NoiseLevel, string> = {
  silencioso: 'Silencioso',
  suave: 'Suave',
  sonoro: 'Sonoro',
};

export const TEXTURE_LABELS: Record<TextureType, string> = {
  liso: 'Liso',
  rugoso: 'Rugoso',
  blando: 'Blando',
  firme: 'Firme',
};

export const CHEW_LABELS: Record<ChewResistance, string> = {
  na: 'No aplica',
  leve: 'Masticadores leves',
  moderado: 'Masticadores moderados',
  fuerte: 'Masticadores fuertes',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  wompi_bancolombia: 'Bancolombia (Botón Wompi)',
  wompi_nequi: 'Nequi (Push al celular)',
  wompi_pse: 'PSE (Todos los bancos / Davivienda)',
  wompi_daviplata: 'DaviPlata (Vía Wompi)',
  wompi_card_nu: 'Tarjeta Crédito/Débito (Nu / Mastercard / Visa)',
  contraentrega: 'Pago Contraentrega',
};

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pendiente_pago: 'Pendiente de pago',
  pagado: 'Pagado',
  en_preparacion: 'En preparación',
  enviado: 'Enviado',
  entregado: 'Entregado',
  cancelado: 'Cancelado / Devuelto',
};
