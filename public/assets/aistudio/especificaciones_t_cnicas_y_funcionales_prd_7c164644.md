# Documento de Especificaciones de Producto (PRD)
## Plataforma E-Commerce de Productos Sensoriales y Terapéuticos (Colombia)

**Versión:** 1.0  
**Tipo de Producto:** Aplicación Web Responsiva (Storefront + Panel de Administración)  
**Modelo de Negocio:** Tienda Propia (B2C)  
**Mercado Objetivo:** Colombia (Moneda: COP `$`)

---

## 1. Resumen Ejecutivo y Propósito
Desarrollar una plataforma web de comercio electrónico especializada en la venta de juguetes, herramientas de regulación sensorial y productos de apoyo para personas dentro del espectro autista en Colombia. La plataforma destacará por su **diseño neuroafirmativo y accesible (baja carga sensorial)**, un sistema de **filtrado clínico/sensorial avanzado**, pasarelas de pago locales integradas y un panel administrativo completo para la gestión autónoma del catálogo, suscripciones y logística.

---

## 2. Público Objetivo y Roles de Usuario
1. **Comprador Final (Madres, padres, cuidadores, adultos autistas):** Buscan productos seguros, filtrados por necesidades sensoriales específicas, con información clara y un proceso de compra sin fricciones.
2. **Profesionales / Terapeutas (Terapeutas ocupacionales, fonoaudiólogos, psicólogos):** Compran insumos para consulta o crean listas de recomendaciones para sus pacientes.
3. **Administrador de la Tienda (Propietario/Operador):** Gestiona el inventario, crea nuevos productos, administra suscripciones, procesa pedidos y revisa métricas de ventas.

---

## 3. Diferenciadores Clave y Accesibilidad (UX/UI Neuroafirmativa)
El diseño de la interfaz debe cumplir con estándares de accesibilidad web (**WCAG 2.1 AA**) y principios de diseño para neurodivergentes:

* **Selector de Modo Sensorial (Interruptor Global en el Header):**
  * *Modo Estándar:* Colores suaves, contrastes equilibrados y tipografía legible (ej. Atkinson Hyperlegible, Inter o Nunito).
  * *Modo Baja Estimulación (Calma):* Paleta monocromática o tonos pastel muy tenues, eliminación total de animaciones/transiciones, reducción de densidad visual y bloqueo de elementos emergentes (pop-ups).
* **Navegación Predecible:** Estructura limpia, sin carruseles automáticos ni temporizadores de urgencia agresivos ("¡Compra ya!").
* **Fichas de Producto Enriquecidas:**
  * Especificación explícita de materiales (libre de BPA, silicona grado alimenticio, peso exacto en gramos/kg).
  * Nivel de ruido que genera el producto (Silencioso, Suave, Sonoro).
  * Textura (Liso, Rugoso, Blando, Firme).
  * Nivel de resistencia (Ideal para masticadores leves, moderados o fuertes).
  * Guía de uso y beneficios terapéuticos (avalado o redactado con enfoque profesional).

---

## 4. Requerimientos Funcionales: Tienda Online (Storefront)

### 4.1. Catálogo y Búsqueda Avanzada
* **Buscador predictivo** con tolerancia a errores tipográficos.
* **Sistema de Filtros Multicriterio:**
  * *Por Perfil Sensorial:* Hiposensibilidad (buscadores sensoriales) vs. Hipersensibilidad (evitadores/regulación).
  * *Por Sistema Sensorial:* Táctil, Propioceptivo (peso/presión), Vestibular (movimiento/equilibrio), Auditivo, Visual, Oral/Masticable.
  * *Por Rango de Edad:* 0-2 años, 3-5 años, 6-12 años, Adolescentes, Adultos.
  * *Por Habilidad / Objetivo:* Motricidad fina, concentración, calma/ansiedad, comunicación, transición de rutinas.
  * *Por Precio y Disponibilidad.*

### 4.2. Cajas Sensoriales por Suscripción (Recurrentes)
* Sección dedicada para suscribirse a cajas mensuales o bimestrales personalizadas según el perfil sensorial y edad del usuario.
* Gestión de suscripción desde el perfil del cliente (pausar, cambiar nivel/edad o cancelar).

### 4.3. Listas de Deseos y Recomendación Terapéutica
* Los usuarios (especialmente terapeutas o padres) pueden crear listas de productos ("Kit Escolar", "Regulación en Casa") y compartirlas mediante un enlace público o por WhatsApp.

### 4.4. Reseñas Verificadas con Contexto
* Sistema de calificación (1 a 5 estrellas) donde los compradores pueden etiquetar su reseña con contexto útil (ej. *"Comprado para niño de 6 años"*, *"Uso: regulación auditiva"*, *"Durabilidad alta"*).

### 4.5. Carrito y Proceso de Checkout (Colombia)
* Cálculo automático de costos de envío según departamento y municipio de Colombia (integración con tarifas de transportadoras locales como Servientrega, Inter Rapidísimo, Coordinadora o Envia, o tabla configurable por zonas).
* **Métodos de Pago Locales Integrados:**
  * Transferencias/Botones directos y pagos vía pasarela colombiana (**Wompi** o **PayU** / **Mercado Pago**) que soporten:
    * **Bancolombia** (Botón Bancolombia / Transferencia).
    * **Nequi** (Notificación push directa al celular).
    * **Davivienda** (DaviPlata / PSE).
    * **Nu Colombia** (Tarjetas de crédito/débito Mastercard).
    * **PSE** (Todos los bancos en Colombia) y tarjetas de crédito/débito generales.
  * *Opcional:* Pago Contraentrega (habilitable/deshabilitable por ciudad desde el panel admin).

---

## 5. Requerimientos Funcionales: Panel de Administración (Backoffice)

El panel debe ser intuitivo, protegido por autenticación segura (2FA opcional) y permitir total autonomía sin depender de un programador para el día a día:

### 5.1. Gestión de Catálogo e Inventario (CRUD Completo)
* **Creación y Edición de Productos:** Formulario estructurado para añadir nuevos productos fácilmente con:
  * Nombre, SKU, descripción corta y larga, precio normal y precio de oferta (en COP).
  * Carga múltiple de imágenes (con compresión automática) y soporte para videos cortos demostrativos (sin audio automático).
  * Asignación de etiquetas sensoriales, edades y nivel de resistencia.
  * Gestión de variantes (ej. color, talla, peso: 2 kg vs. 4 kg).
* **Control de Stock:**
  * Descuento automático de inventario al confirmar el pago.
  * Alertas visuales de "Stock Bajo" configurable por producto.
  * Historial de movimientos de inventario.

### 5.2. Gestión de Pedidos y Logística
* Listado de pedidos con filtros por estado: *Pendiente de pago, Pagado, En preparación, Enviado, Entregado, Cancelado/Devuelto*.
* Generación de guía/resumen de empaque en PDF para imprimir.
* Campo para ingresar el número de guía de la transportadora y envío automático de notificación al cliente (por correo y/o WhatsApp) con el enlace de rastreo.

### 5.3. Gestión de Suscripciones y Clientes
* Visualización de suscriptores activos, historial de cajas enviadas y control de cobros recurrentes.
* Base de datos de clientes con historial de compras.

### 5.4. Dashboard y Reportes
* Métricas clave: Ventas del día/mes, ticket promedio, productos más vendidos, categorías sensoriales más buscadas y estado de ingresos por método de pago.

---

## 6. Requerimientos No Funcionales y Técnicos

* **Rendimiento:** Tiempo de carga inicial menor a 2.5 segundos en conexiones móviles 4G en Colombia (Core Web Vitals optimizados).
* **Responsividad (Mobile-First):** El 75%+ del tráfico de e-commerce en Colombia proviene de dispositivos móviles; toda la tienda y el panel deben funcionar perfectamente en smartphones.
* **Seguridad y Cumplimiento Legal (Colombia):**
  * Certificado SSL (HTTPS) obligatorio.
  * Cumplimiento de la **Ley 1581 de 2012 (Habeas Data)** con casilla explícita de aceptación de política de tratamiento de datos personales en el registro y checkout.
  * Cumplimiento del **Estatuto del Consumidor (Ley 1480 de 2011)**: Enlace visible a términos y condiciones, políticas de garantía, derecho de retracto y enlace a la Superintendencia de Industria y Comercio (SIC).
* **SEO Técnico:** URLs amigables, metadatos dinámicos por producto y datos estructurados (Schema.org `Product`) para aparecer en Google Shopping.

---

## 7. Arquitectura Tecnológica Sugerida (Stack Recomendado)

Para garantizar escalabilidad, facilidad de mantenimiento y excelente rendimiento:

* **Frontend (Tienda + Admin):** Next.js (React) con TypeScript y Tailwind CSS (permite renderizado híbrido SSR/SSG ideal para SEO y velocidad, además de facilitar el cambio de temas para el *Modo Calma*).
* **Backend / Base de Datos:** PostgreSQL (vía Supabase o Node.js/NestJS) para manejar relaciones complejas entre productos, variantes, atributos sensoriales e inventario transaccional.
* **Almacenamiento Multimedia:** Cloudinary o AWS S3 (optimización automática de imágenes a formato WebP).
* **Pasarela de Pagos Principal:** **Wompi (Bancolombia)** — permite nativamente Bancolombia, Nequi, PSE (incluyendo Davivienda/DaviPlata), tarjetas Nu/Mastercard/Visa y suscripciones (tokenización de tarjetas) con tarifas competitivas en Colombia.
* **Infraestructura / Hosting:** Vercel o AWS (con CDN global para baja latencia en Latinoamérica).

---

## 8. Fases de Desarrollo Sugeridas (Roadmap)

* **Fase 1 (MVP - Semanas 1 a 4):** Configuración de base de datos, diseño UI con Modo Calma, catálogo con filtros sensoriales, panel admin para crear productos/inventario y checkout integrado con Wompi (Nequi, Bancolombia, PSE, Tarjetas).
* **Fase 2 (Semanas 5 a 6):** Implementación de listas de deseos compartibles, sistema de reseñas contextuales y automatización de notificaciones de envío.
* **Fase 3 (Semanas 7 a 8):** Módulo de cajas sensoriales por suscripción recurrente, analíticas avanzadas en el panel admin y pruebas de accesibilidad con usuarios reales.