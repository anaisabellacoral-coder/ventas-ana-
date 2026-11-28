import fs from 'fs';
import path from 'path';
import {
  CityCodRule,
  InventoryLog,
  Order,
  Product,
  Review,
  ShippingQuote,
  Subscription,
  WishList,
} from '../src/types';
import { COLOMBIA_CITIES, FREE_SHIPPING_THRESHOLD_COP } from '../src/data/colombia';

export interface StoreDatabase {
  products: Product[];
  reviews: Review[];
  wishlists: WishList[];
  orders: Order[];
  subscriptions: Subscription[];
  inventoryLogs: InventoryLog[];
  cityCodRules: CityCodRule[];
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'store.json');

const SEED_PRODUCTS: Product[] = [
  {
    id: 'prod-cobija-peso',
    sku: 'CS-PROP-001',
    name: 'Cobija Terapéutica de Peso Distribuido',
    shortDescription:
      'Presión profunda uniforme con microesferas de vidrio silenciosas y funda respirable en algodón orgánico.',
    longDescription:
      'Diseñada para brindar estimulación propioceptiva profunda (Deep Touch Pressure) sin generar ruido al moverse. Su costura en cuadrícula de 10 cm distribuye el peso de manera homogénea sobre el cuerpo, ayudando a disminuir la activación del sistema nervioso simpático antes de dormir o durante momentos de sobrecarga sensorial.',
    price: 295000,
    salePrice: 265000,
    category: 'Regulación Propioceptiva',
    illustrationKey: 'weighted_blanket',
    sensoryProfiles: ['hipersensibilidad', 'hiposensibilidad'],
    sensorySystems: ['propioceptivo', 'tactil'],
    ageRanges: ['3-5', '6-12', 'adolescentes', 'adultos'],
    goals: ['calma_ansiedad', 'transicion_rutinas', 'concentracion'],
    materials: 'Algodón orgánico certificado OEKO-TEX y microesferas de vidrio hipoalergénicas libres de plomo y BPA',
    weightGrams: 3000,
    noiseLevel: 'silencioso',
    texture: 'liso',
    chewResistance: 'na',
    therapeuticGuide:
      'Recomendada por terapia ocupacional en una proporción aproximada del 10% del peso corporal. Úsala en sesiones de 20 a 30 minutos sobre piernas o espalda para favorecer transiciones tranquilas o conciliar el sueño. Nunca debe cubrir el rostro ni restringir la libertad de movimiento.',
    videoDemoNote: 'Demostración silenciosa de caída uniforme y tejido respirable.',
    lowStockThreshold: 4,
    featured: true,
    variants: [
      { id: 'var-cob-2kg', label: '2 kg · Gris Niebla (100×150 cm)', priceDelta: 0, stock: 9, skuSuffix: '2KG' },
      { id: 'var-cob-4kg', label: '4 kg · Verde Salvia (120×180 cm)', priceDelta: 45000, stock: 3, skuSuffix: '4KG' },
      { id: 'var-cob-6kg', label: '6 kg · Pizarra (140×200 cm)', priceDelta: 85000, stock: 6, skuSuffix: '6KG' },
    ],
  },
  {
    id: 'prod-protectores-auditivos',
    sku: 'CS-AUD-002',
    name: 'Protectores Auditivos de Atenuación Suave (27 dB)',
    shortDescription:
      'Reducción acústica sin aislamiento total, diadema acolchada sin puntos de presión.',
    longDescription:
      'Atenúan ruidos agudos e impredecibles de centros comerciales, aulas escolares, transporte público y celebraciones, manteniendo la audibilidad de la voz humana cercana. Sus almohadillas de espuma viscoelástica evitan la presión excesiva sobre la mandíbula y las sienes.',
    price: 118000,
    category: 'Protección Auditiva',
    illustrationKey: 'ear_defenders',
    sensoryProfiles: ['hipersensibilidad'],
    sensorySystems: ['auditivo'],
    ageRanges: ['0-2', '3-5', '6-12', 'adolescentes', 'adultos'],
    goals: ['calma_ansiedad', 'concentracion', 'transicion_rutinas'],
    materials: 'Polímero ABS reciclado libre de látex y almohadillas en cuero sintético suave hipoalergénico',
    weightGrams: 195,
    noiseLevel: 'silencioso',
    texture: 'blando',
    chewResistance: 'na',
    therapeuticGuide:
      'Ideal para anticipar entornos ruidosos. Presenta el protector en un momento de calma antes de salir de casa. Permite que la persona decida cuándo ponérselo o retirarlo para respetar su autonomía sensorial.',
    videoDemoNote: 'Ajuste telescópico silencioso sin clics metálicos bruscos.',
    lowStockThreshold: 5,
    featured: true,
    variants: [
      { id: 'var-aud-inf', label: 'Infantil (2–10 años) · Azul Mineral', priceDelta: 0, stock: 14, skuSuffix: 'INF' },
      { id: 'var-aud-juv', label: 'Juvenil / Adulto · Grafito Mate', priceDelta: 12000, stock: 8, skuSuffix: 'ADU' },
    ],
  },
  {
    id: 'prod-collar-masticable',
    sku: 'CS-ORAL-003',
    name: 'Collar Masticable Sensorial en Silicona Médica',
    shortDescription:
      'Superficie con doble textura (lisa y estriada) con broche de seguridad de liberación rápida.',
    longDescription:
      'Alternativa segura e higiénica para la necesidad de estimulación oral o masticación frente al estrés, la concentración o el aburrimiento. El cordón de satén suave no hala el cabello y cuenta con broche separable ante tirones fuertes.',
    price: 48000,
    salePrice: 42000,
    category: 'Regulación Oral',
    illustrationKey: 'chew_pendant',
    sensoryProfiles: ['hiposensibilidad', 'hipersensibilidad'],
    sensorySystems: ['oral', 'tactil', 'propioceptivo'],
    ageRanges: ['3-5', '6-12', 'adolescentes', 'adultos'],
    goals: ['calma_ansiedad', 'concentracion'],
    materials: 'Silicona 100% grado alimenticio certificada FDA, libre de BPA, PVC, plomo y ftalatos',
    weightGrams: 38,
    noiseLevel: 'silencioso',
    texture: 'rugoso',
    chewResistance: 'fuerte',
    therapeuticGuide:
      'Lavar con agua tibia y jabón neutro antes y después de cada uso. Revisar semanalmente integridad de la silicona. En masticadores intensos, elegir la variante Extra Firme.',
    videoDemoNote: 'Flexión elástica silenciosa y prueba de broche de seguridad.',
    lowStockThreshold: 8,
    featured: true,
    variants: [
      { id: 'var-col-mod', label: 'Dureza Moderada · Verde Eucalipto', priceDelta: 0, stock: 18, skuSuffix: 'MOD' },
      { id: 'var-col-fue', label: 'Extra Firme · Azul Pizarra', priceDelta: 4000, stock: 3, skuSuffix: 'XFR' },
    ],
  },
  {
    id: 'prod-discos-vestibulares',
    sku: 'CS-VEST-004',
    name: 'Set de 5 Piedras de Equilibrio Vestibular Antideslizantes',
    shortDescription:
      'Circuito modular de alturas progresivas para integración vestibular, coordinación y juego motor.',
    longDescription:
      'Cada piedra cuenta con base de goma antideslizante que protege pisos en madera o cerámica y textura superior con relieve táctil suave. Permite armar rutas predecibles en consultorio o en sala para trabajar planificación motora y regulación del movimiento.',
    price: 189000,
    category: 'Integración Vestibular',
    illustrationKey: 'balance_stones',
    sensoryProfiles: ['hiposensibilidad'],
    sensorySystems: ['vestibular', 'propioceptivo', 'tactil'],
    ageRanges: ['3-5', '6-12'],
    goals: ['motricidad_fina', 'concentracion', 'transicion_rutinas'],
    materials: 'Polipropileno de alta densidad libre de BPA con borde inferior en caucho termoplástico TPE',
    weightGrams: 1850,
    noiseLevel: 'silencioso',
    texture: 'rugoso',
    chewResistance: 'na',
    therapeuticGuide:
      'Sugerencia de terapeuta ocupacional: organiza recorridos cortos de 3 a 5 pasos antes de tareas escolares que requieran permanecer sentado, ayudando a organizar el sistema vestibular.',
    videoDemoNote: 'Apilamiento compacto y apoyo antideslizante sin ruido de impacto.',
    lowStockThreshold: 4,
    featured: true,
    variants: [
      { id: 'var-dis-5', label: 'Set x5 · Tonos Botánicos Neutros', priceDelta: 0, stock: 7, skuSuffix: 'S5' },
    ],
  },
  {
    id: 'prod-reloj-liquido',
    sku: 'CS-VIS-005',
    name: 'Temporizador Visual de Flujo Lento en Aceite Mineral',
    shortDescription:
      'Goteo rítmico silencioso de 3 minutos para acompañar pausas de calma y transiciones.',
    longDescription:
      'A diferencia de los cronómetros sonoros que generan sobresalto, este reloj visual muestra el paso del tiempo de forma concreta y predecible mediante gotas densas que descienden lentamente por planos inclinados.',
    price: 54000,
    category: 'Apoyo Visual y Transiciones',
    illustrationKey: 'liquid_timer',
    sensoryProfiles: ['hipersensibilidad', 'hiposensibilidad'],
    sensorySystems: ['visual'],
    ageRanges: ['3-5', '6-12', 'adolescentes', 'adultos'],
    goals: ['transicion_rutinas', 'calma_ansiedad', 'concentracion'],
    materials: 'Acrílico grueso resistente a caídas cotidianas, agua purificada y aceite mineral no tóxico sellado',
    weightGrams: 260,
    noiseLevel: 'silencioso',
    texture: 'liso',
    chewResistance: 'na',
    therapeuticGuide:
      'Útil para anunciar cambios de actividad ("cuando bajen todas las gotas, guardamos los bloques") o como foco visual en un rincón de regulación.',
    videoDemoNote: 'Flujo descendente continuo sin luces LED ni parpadeos.',
    lowStockThreshold: 6,
    featured: false,
    variants: [
      { id: 'var-rel-az', label: 'Azul / Verde Agua (3 min)', priceDelta: 0, stock: 12, skuSuffix: 'AZ' },
      { id: 'var-rel-am', label: 'Ámbar Suave / Salvia (3 min)', priceDelta: 0, stock: 2, skuSuffix: 'AM' },
    ],
  },
  {
    id: 'prod-chaleco-compresion',
    sku: 'CS-PROP-006',
    name: 'Chaleco de Compresión Propioceptiva Ajustable',
    shortDescription:
      'Neopreno microperforado respirable con ajuste lateral graduable sin ruido de velcro.',
    longDescription:
      'Ofrece un abrazo suave y constante alrededor del torso sin peso añadido, ideal para clima templado o cálido en Colombia. Se puede usar debajo o encima de la camiseta escolar con total discreción.',
    price: 164000,
    category: 'Regulación Propioceptiva',
    illustrationKey: 'compression_vest',
    sensoryProfiles: ['hiposensibilidad', 'hipersensibilidad'],
    sensorySystems: ['propioceptivo', 'tactil'],
    ageRanges: ['3-5', '6-12', 'adolescentes'],
    goals: ['concentracion', 'calma_ansiedad', 'transicion_rutinas'],
    materials: 'Neopreno médico microperforado libre de látex con costuras planas antiroce',
    weightGrams: 340,
    noiseLevel: 'silencioso',
    texture: 'blando',
    chewResistance: 'na',
    therapeuticGuide:
      'Ajustar hasta sentir una presión firme pero cómoda que permita respirar profundamente sin restricción. Se recomienda alternar bloques de 30 minutos de uso con pausas libres.',
    videoDemoNote: 'Cierre lateral silencioso y elasticidad bidireccional.',
    lowStockThreshold: 4,
    featured: true,
    variants: [
      { id: 'var-cha-s', label: 'Talla S (4–6 años · Contorno 58–66 cm)', priceDelta: 0, stock: 5, skuSuffix: 'S' },
      { id: 'var-cha-m', label: 'Talla M (7–10 años · Contorno 67–76 cm)', priceDelta: 10000, stock: 7, skuSuffix: 'M' },
      { id: 'var-cha-l', label: 'Talla L (11–14 años · Contorno 77–86 cm)', priceDelta: 20000, stock: 4, skuSuffix: 'L' },
    ],
  },
  {
    id: 'prod-cepillos-tactiles',
    sku: 'CS-TACT-007',
    name: 'Kit de Cepillos Sensoriales Protocolo Táctil (x3)',
    shortDescription:
      'Cerdas suaves de grado terapéutico diseñadas para desensibilización táctil progresiva.',
    longDescription:
      'Herramienta clásica de terapia ocupacional para ayudar a modular respuestas táctiles defensivas en brazos, piernas y espalda siguiendo las indicaciones del profesional tratante.',
    price: 46000,
    category: 'Estimulación Táctil',
    illustrationKey: 'tactile_brushes',
    sensoryProfiles: ['hipersensibilidad', 'hiposensibilidad'],
    sensorySystems: ['tactil', 'propioceptivo'],
    ageRanges: ['0-2', '3-5', '6-12'],
    goals: ['calma_ansiedad', 'transicion_rutinas'],
    materials: 'Polietileno grado médico libre de látex y cerdas sintéticas redondeadas ultrasuaves',
    weightGrams: 110,
    noiseLevel: 'silencioso',
    texture: 'blando',
    chewResistance: 'na',
    therapeuticGuide:
      'Utilizar aplicando presión firme y uniforme (nunca cosquillas superficiales) siguiendo la orientación de tu terapeuta ocupacional.',
    videoDemoNote: 'Deslizamiento suave de cerdas sin fricción sonora.',
    lowStockThreshold: 6,
    featured: false,
    variants: [
      { id: 'var-cep-3', label: 'Pack x3 unidades · Blanco / Salvia', priceDelta: 0, stock: 15, skuSuffix: 'X3' },
    ],
  },
  {
    id: 'prod-cubo-silencioso',
    sku: 'CS-FINA-008',
    name: 'Cubo de Regulación Táctil Ultra Silencioso',
    shortDescription:
      'Seis caras con rodillo, textura acanalada, palanca amortiguada y esfera suave para el aula.',
    longDescription:
      'Pensado específicamente para colegios, oficinas y reuniones donde los juguetes sonoros distraen al entorno. Sus mecanismos están amortiguados en silicona para reducir el clic mecánico.',
    price: 39000,
    category: 'Motricidad y Foco',
    illustrationKey: 'fidget_cube',
    sensoryProfiles: ['hiposensibilidad'],
    sensorySystems: ['tactil', 'propioceptivo'],
    ageRanges: ['6-12', 'adolescentes', 'adultos'],
    goals: ['concentracion', 'motricidad_fina', 'calma_ansiedad'],
    materials: 'Silicona mate de tacto sedoso y núcleo de polímero ABS libre de BPA',
    weightGrams: 65,
    noiseLevel: 'suave',
    texture: 'firme',
    chewResistance: 'na',
    therapeuticGuide:
      'Permite canalizar inquietud motora fina en una sola mano mientras la atención visual y auditiva permanece disponible para escuchar o leer.',
    videoDemoNote: 'Demostración de las 6 caras táctiles con amortiguación.',
    lowStockThreshold: 10,
    featured: true,
    variants: [
      { id: 'var-cub-gr', label: 'Gris Mineral', priceDelta: 0, stock: 22, skuSuffix: 'GR' },
      { id: 'var-cub-sa', label: 'Verde Salvia', priceDelta: 0, stock: 11, skuSuffix: 'SA' },
    ],
  },
  {
    id: 'prod-tablero-rutinas',
    sku: 'CS-COM-009',
    name: 'Tablero Magnético de Rutinas con 36 Pictogramas',
    shortDescription:
      'Secuencias visuales lavables para anticipar mañana, tarde y noche sin sobrecarga.',
    longDescription:
      'Facilita la comunicación receptiva, la autonomía diaria y transiciones predecibles en casa o consulta. Incluye 36 pictogramas de alto contraste con texto claro en español colombiano y espacio en blanco para personalizar.',
    price: 89000,
    category: 'Comunicación y Rutinas',
    illustrationKey: 'visual_schedule',
    sensoryProfiles: ['hipersensibilidad', 'hiposensibilidad'],
    sensorySystems: ['visual'],
    ageRanges: ['0-2', '3-5', '6-12'],
    goals: ['transicion_rutinas', 'comunicacion', 'calma_ansiedad'],
    materials: 'Madera de reforestación sellada al agua y fichas imantadas en PVC flexible libre de ftalatos',
    weightGrams: 620,
    noiseLevel: 'silencioso',
    texture: 'liso',
    chewResistance: 'na',
    therapeuticGuide:
      'Coloca únicamente de 3 a 5 pasos visibles a la vez para evitar saturación visual. Invita a girar cada ficha al completar la actividad.',
    videoDemoNote: 'Adhesión magnética suave y contraste legible.',
    lowStockThreshold: 5,
    featured: false,
    variants: [
      { id: 'var-tab-es', label: 'Español · 36 Pictogramas', priceDelta: 0, stock: 10, skuSuffix: 'ES' },
    ],
  },
];

const SEED_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    productId: 'prod-cobija-peso',
    authorName: 'Carolina Méndez',
    rating: 5,
    comment:
      'La tela es fresca incluso en Cali y las microesferas no suenan nada al voltearse. Nos ayudó muchísimo en la rutina de lectura antes de dormir.',
    contextTag: 'Comprado para niño de 6 años · Uso: sueño y calma',
    verifiedPurchase: true,
    createdAt: '2026-10-18T14:20:00.000Z',
  },
  {
    id: 'rev-2',
    productId: 'prod-protectores-auditivos',
    authorName: 'Dr. Andrés Villamil (T.O.)',
    rating: 5,
    comment:
      'Los recomiendo en consulta porque no aprietan la articulación temporomandibular y atenúan los picos sonoros sin desconectar al niño de la clase.',
    contextTag: 'Terapeuta Ocupacional · Uso: regulación auditiva escolar',
    verifiedPurchase: true,
    createdAt: '2026-10-29T09:15:00.000Z',
  },
  {
    id: 'rev-3',
    productId: 'prod-collar-masticable',
    authorName: 'Juliana Restrepo',
    rating: 5,
    comment:
      'La variante Extra Firme resistió perfecto cuatro meses de uso diario en el colegio sin marcarse. Muy fácil de lavar.',
    contextTag: 'Comprado para niño de 8 años · Durabilidad alta',
    verifiedPurchase: true,
    createdAt: '2026-11-04T17:40:00.000Z',
  },
  {
    id: 'rev-4',
    productId: 'prod-cubo-silencioso',
    authorName: 'Mateo Giraldo',
    rating: 5,
    comment:
      'Como adulto autista en trabajo de oficina, el rodillo silencioso me permite concentrarme en videollamadas sin incomodar a nadie.',
    contextTag: 'Uso adulto · Concentración en oficina',
    verifiedPurchase: true,
    createdAt: '2026-11-12T11:05:00.000Z',
  },
];

const SEED_WISHLISTS: WishList[] = [
  {
    id: 'wl-1',
    slug: 'kit-escolar-regulacion',
    title: 'Kit Escolar de Regulación Sensorial',
    authorName: 'Dra. Laura Gómez',
    authorRole: 'Terapeuta Ocupacional',
    notes:
      'Selección discreta y silenciosa para favorecer permanencia en aula, transiciones entre materias y tolerancia al ruido del descanso.',
    productIds: ['prod-protectores-auditivos', 'prod-cubo-silencioso', 'prod-chaleco-compresion'],
    createdAt: '2026-10-20T10:00:00.000Z',
  },
  {
    id: 'wl-2',
    slug: 'regulacion-en-casa',
    title: 'Regulación en Casa — Tarde Tranquila',
    authorName: 'Paola Quintero',
    authorRole: 'Madre / Padre',
    notes:
      'Herramientas que usamos después de la ruta escolar para bajar revoluciones y anticipar la cena y el baño.',
    productIds: ['prod-cobija-peso', 'prod-reloj-liquido', 'prod-tablero-rutinas'],
    createdAt: '2026-11-02T16:30:00.000Z',
  },
];

const SEED_ORDERS: Order[] = [
  {
    id: 'ord-1001',
    orderNumber: 'CS-2026-1042',
    customerName: 'Valentina Ospina',
    customerDocument: '1020458912',
    customerEmail: 'valentina.ospina@ejemplo.co',
    customerPhone: '3104558899',
    department: 'Antioquia',
    municipality: 'Medellín',
    address: 'Calle 10 Sur # 34-18 Apto 502, El Poblado',
    carrier: 'Coordinadora',
    shippingCost: 0,
    subtotal: 265000 + 39000,
    total: 304000,
    paymentMethod: 'wompi_nequi',
    paymentStatus: 'aprobado',
    status: 'enviado',
    trackingNumber: 'COO-78945123',
    trackingUrl: 'https://www.coordinadora.com/portafolio-de-servicios/servicios-en-linea/rastrear-guias/?guia=COO-78945123',
    notificationSentNote: 'Notificado por WhatsApp y correo el 2026-11-26',
    habeasDataAccepted: true,
    items: [
      {
        productId: 'prod-cobija-peso',
        productName: 'Cobija Terapéutica de Peso Distribuido',
        variantId: 'var-cob-2kg',
        variantLabel: '2 kg · Gris Niebla (100×150 cm)',
        sku: 'CS-PROP-001-2KG',
        quantity: 1,
        unitPrice: 265000,
      },
      {
        productId: 'prod-cubo-silencioso',
        productName: 'Cubo de Regulación Táctil Ultra Silencioso',
        variantId: 'var-cub-gr',
        variantLabel: 'Gris Mineral',
        sku: 'CS-FINA-008-GR',
        quantity: 1,
        unitPrice: 39000,
      },
    ],
    createdAt: '2026-11-26T15:10:00.000Z',
  },
  {
    id: 'ord-1002',
    orderNumber: 'CS-2026-1043',
    customerName: 'Santiago Rojas',
    customerDocument: '80192837',
    customerEmail: 'santiago.rojas@ejemplo.co',
    customerPhone: '3157721144',
    department: 'Bogotá D.C.',
    municipality: 'Bogotá D.C.',
    address: 'Carrera 15 # 104-32 Torre B',
    carrier: 'Servientrega',
    shippingCost: 11500,
    subtotal: 118000,
    total: 129500,
    paymentMethod: 'wompi_bancolombia',
    paymentStatus: 'aprobado',
    status: 'en_preparacion',
    habeasDataAccepted: true,
    items: [
      {
        productId: 'prod-protectores-auditivos',
        productName: 'Protectores Auditivos de Atenuación Suave (27 dB)',
        variantId: 'var-aud-inf',
        variantLabel: 'Infantil (2–10 años) · Azul Mineral',
        sku: 'CS-AUD-002-INF',
        quantity: 1,
        unitPrice: 118000,
      },
    ],
    createdAt: '2026-11-27T11:30:00.000Z',
  },
  {
    id: 'ord-1003',
    orderNumber: 'CS-2026-1044',
    customerName: 'Marcela Castaño',
    customerDocument: '52991034',
    customerEmail: 'marcela.castano@ejemplo.co',
    customerPhone: '3008812233',
    department: 'Valle del Cauca',
    municipality: 'Cali',
    address: 'Av. 6N # 28-40 Granada',
    carrier: 'Inter Rapidísimo',
    shippingCost: 13500,
    subtotal: 189000,
    total: 202500,
    paymentMethod: 'wompi_pse',
    paymentStatus: 'aprobado',
    status: 'pagado',
    habeasDataAccepted: true,
    items: [
      {
        productId: 'prod-discos-vestibulares',
        productName: 'Set de 5 Piedras de Equilibrio Vestibular Antideslizantes',
        variantId: 'var-dis-5',
        variantLabel: 'Set x5 · Tonos Botánicos Neutros',
        sku: 'CS-VEST-004-S5',
        quantity: 1,
        unitPrice: 189000,
      },
    ],
    createdAt: '2026-11-28T09:15:00.000Z',
  },
];

const SEED_SUBSCRIPTIONS: Subscription[] = [
  {
    id: 'sub-1',
    code: 'CAJA-2026-081',
    customerName: 'Diana Patricia Mora',
    customerEmail: 'diana.mora@ejemplo.co',
    customerPhone: '3124456677',
    department: 'Bogotá D.C.',
    municipality: 'Bogotá D.C.',
    cadence: 'mensual',
    price: 149000,
    sensoryProfile: 'hipersensibilidad',
    ageRange: '6-12',
    primarySystem: 'tactil',
    status: 'activa',
    nextBillingDate: '2026-12-15',
    boxesDelivered: 3,
    createdAt: '2026-09-15T10:00:00.000Z',
  },
  {
    id: 'sub-2',
    code: 'CAJA-2026-094',
    customerName: 'Camilo Andrés Duarte',
    customerEmail: 'camilo.duarte@ejemplo.co',
    customerPhone: '3189901122',
    department: 'Santander',
    municipality: 'Bucaramanga',
    cadence: 'bimestral',
    price: 135000,
    sensoryProfile: 'hiposensibilidad',
    ageRange: '3-5',
    primarySystem: 'propioceptivo',
    status: 'activa',
    nextBillingDate: '2027-01-05',
    boxesDelivered: 2,
    createdAt: '2026-09-05T14:20:00.000Z',
  },
];

const SEED_LOGS: InventoryLog[] = [
  {
    id: 'log-1',
    productId: 'prod-cobija-peso',
    productName: 'Cobija Terapéutica de Peso Distribuido',
    variantLabel: '2 kg · Gris Niebla (100×150 cm)',
    delta: -1,
    reason: 'Venta confirmada (CS-2026-1042)',
    timestamp: '2026-11-26T15:10:00.000Z',
  },
  {
    id: 'log-2',
    productId: 'prod-protectores-auditivos',
    productName: 'Protectores Auditivos de Atenuación Suave (27 dB)',
    variantLabel: 'Infantil (2–10 años) · Azul Mineral',
    delta: -1,
    reason: 'Venta confirmada (CS-2026-1043)',
    timestamp: '2026-11-27T11:30:00.000Z',
  },
  {
    id: 'log-3',
    productId: 'prod-discos-vestibulares',
    productName: 'Set de 5 Piedras de Equilibrio Vestibular Antideslizantes',
    variantLabel: 'Set x5 · Tonos Botánicos Neutros',
    delta: 4,
    reason: 'Ingreso bodega Bogotá',
    timestamp: '2026-11-27T17:00:00.000Z',
  },
];

export function loadStore(): StoreDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial: StoreDatabase = {
      products: SEED_PRODUCTS,
      reviews: SEED_REVIEWS,
      wishlists: SEED_WISHLISTS,
      orders: SEED_ORDERS,
      subscriptions: SEED_SUBSCRIPTIONS,
      inventoryLogs: SEED_LOGS,
      cityCodRules: COLOMBIA_CITIES,
    };
    fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), 'utf-8');
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw) as StoreDatabase;
}

export function saveStore(db: StoreDatabase): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2), 'utf-8');
}

export function calculateShippingQuotes(
  db: StoreDatabase,
  department: string,
  municipality: string,
  subtotal: number
): { quotes: ShippingQuote[]; codEnabled: boolean } {
  const city = db.cityCodRules.find(
    (c) => c.department === department && c.municipality === municipality
  );
  const zone = city?.zone ?? 'regional';
  const codEnabled = city?.codEnabled ?? false;
  const freeEligible = subtotal >= FREE_SHIPPING_THRESHOLD_COP;

  const baseRates: Record<'central' | 'regional' | 'especial', number> = {
    central: 11500,
    regional: 16500,
    especial: 24000,
  };

  const base = baseRates[zone];
  const quotes: ShippingQuote[] = [
    {
      carrier: 'Servientrega',
      service: 'Estándar Nacional',
      estimatedDays: zone === 'central' ? '1–2 días hábiles' : zone === 'regional' ? '2–3 días hábiles' : '4–6 días hábiles',
      cost: freeEligible ? 0 : base,
      freeEligible,
    },
    {
      carrier: 'Coordinadora',
      service: 'Entrega Programada',
      estimatedDays: zone === 'central' ? '1–2 días hábiles' : zone === 'regional' ? '2–4 días hábiles' : '4–6 días hábiles',
      cost: freeEligible ? 0 : base + 1500,
      freeEligible,
    },
    {
      carrier: 'Inter Rapidísimo',
      service: 'Paqueteo Económico',
      estimatedDays: zone === 'central' ? '2 días hábiles' : zone === 'regional' ? '3–4 días hábiles' : '5–7 días hábiles',
      cost: freeEligible ? 0 : Math.max(9500, base - 1500),
      freeEligible,
    },
    {
      carrier: 'Envía',
      service: 'Mensajería Certificada',
      estimatedDays: zone === 'central' ? '1–2 días hábiles' : zone === 'regional' ? '2–3 días hábiles' : '4–5 días hábiles',
      cost: freeEligible ? 0 : base + 1000,
      freeEligible,
    },
  ];

  return { quotes, codEnabled };
}
