export type SensoryProfile = 'hiposensibilidad' | 'hipersensibilidad';

export type SensorySystem =
  | 'tactil'
  | 'propioceptivo'
  | 'vestibular'
  | 'auditivo'
  | 'visual'
  | 'oral';

export type AgeRange = '0-2' | '3-5' | '6-12' | 'adolescentes' | 'adultos';

export type TherapeuticGoal =
  | 'motricidad_fina'
  | 'concentracion'
  | 'calma_ansiedad'
  | 'comunicacion'
  | 'transicion_rutinas';

export type NoiseLevel = 'silencioso' | 'suave' | 'sonoro';
export type TextureType = 'liso' | 'rugoso' | 'blando' | 'firme';
export type ChewResistance = 'na' | 'leve' | 'moderado' | 'fuerte';

export type IllustrationKey =
  | 'weighted_blanket'
  | 'ear_defenders'
  | 'chew_pendant'
  | 'balance_stones'
  | 'liquid_timer'
  | 'compression_vest'
  | 'tactile_brushes'
  | 'fidget_cube'
  | 'visual_schedule'
  | 'sensory_box';

export interface ProductVariant {
  id: string;
  label: string;
  priceDelta: number;
  stock: number;
  skuSuffix: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  shortDescription: string;
  longDescription: string;
  price: number;
  salePrice?: number;
  category: string;
  illustrationKey: IllustrationKey;
  sensoryProfiles: SensoryProfile[];
  sensorySystems: SensorySystem[];
  ageRanges: AgeRange[];
  goals: TherapeuticGoal[];
  materials: string;
  weightGrams: number;
  noiseLevel: NoiseLevel;
  texture: TextureType;
  chewResistance: ChewResistance;
  therapeuticGuide: string;
  videoDemoNote: string;
  lowStockThreshold: number;
  featured: boolean;
  variants: ProductVariant[];
}

export interface Review {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  comment: string;
  contextTag: string;
  verifiedPurchase: boolean;
  createdAt: string;
}

export interface WishList {
  id: string;
  slug: string;
  title: string;
  authorName: string;
  authorRole: 'Terapeuta Ocupacional' | 'Madre / Padre' | 'Cuidador' | 'Usuario';
  notes: string;
  productIds: string[];
  createdAt: string;
}

export type PaymentMethod =
  | 'wompi_bancolombia'
  | 'wompi_nequi'
  | 'wompi_pse'
  | 'wompi_card_nu'
  | 'wompi_daviplata'
  | 'contraentrega';

export type OrderStatus =
  | 'pendiente_pago'
  | 'pagado'
  | 'en_preparacion'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export interface OrderItem {
  productId: string;
  productName: string;
  variantId: string;
  variantLabel: string;
  sku: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerDocument: string;
  customerEmail: string;
  customerPhone: string;
  department: string;
  municipality: string;
  address: string;
  carrier: string;
  shippingCost: number;
  subtotal: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: 'aprobado' | 'pendiente';
  status: OrderStatus;
  trackingNumber?: string;
  trackingUrl?: string;
  notificationSentNote?: string;
  habeasDataAccepted: boolean;
  items: OrderItem[];
  createdAt: string;
}

export interface Subscription {
  id: string;
  code: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  department: string;
  municipality: string;
  cadence: 'mensual' | 'bimestral';
  price: number;
  sensoryProfile: SensoryProfile | 'mixto';
  ageRange: AgeRange;
  primarySystem: SensorySystem;
  status: 'activa' | 'pausada' | 'cancelada';
  nextBillingDate: string;
  boxesDelivered: number;
  createdAt: string;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  variantLabel: string;
  delta: number;
  reason: string;
  timestamp: string;
}

export interface CityCodRule {
  department: string;
  municipality: string;
  zone: 'central' | 'regional' | 'especial';
  codEnabled: boolean;
}

export interface ShippingQuote {
  carrier: string;
  service: string;
  estimatedDays: string;
  cost: number;
  freeEligible: boolean;
}

export interface CartItem {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}
