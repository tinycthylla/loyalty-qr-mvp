# Especificación Técnica y de Arquitectura — Loyalty QR SaaS MVP

Documento base de diseño, arquitectura multi-tenant, modelo de datos (preparado para migración a Supabase) y flujos funcionales del MVP de fidelización por acumulación de puntos con QR.

- **Tenant Demo Inicial:** VIP Salón (`biz_vip_salon`)
- **Regla de Negocio Base:** Billetera de puntos acumulables (`$1 = 1 punto`), orientada a servicios recurrentes de alto ticket.

---

## 1. Stack Técnico

| Capa | Tecnología | Propósito |
| :--- | :--- | :--- |
| Framework UI | React 18 + Vite | SPA rápida, modular y lista para producción |
| Estilos | Tailwind CSS + CSS Custom Properties | Sistema de diseño minimalista y tematización multi-tenant dinámica |
| Iconografía | `lucide-react` | Íconos lineales sobrios y consistentes |
| Generación QR | `qrcode.react` (`QRCodeSVG`) | Código QR vectorial de alto contraste para la billetera del cliente |
| Escáner QR | `html5-qrcode` | Lectura de cámara en vivo desde la vista de caja/staff con fallback sin cámara |
| Persistencia MVP | `localStorage` + React Context | Estado reactivo compartido entre las 3 vistas con esquema relacional preparado para Supabase |

---

## 2. Arquitectura Multi-Tenant

Toda la identidad, textos de marca, reglas de puntos, paleta cromática y catálogos semilla viven exclusivamente en `src/config/tenantConfig.js`. Ningún componente visual hardcodea colores del negocio, nombres comerciales, servicios ni premios.

### Inyección de Tema (CSS Variables)
Al iniciar la aplicación, `ThemeProvider` (o `LoyaltyProvider`) aplica las variables del tenant activo en `:root`:

```css
:root {
  --brand-primary: #0A4021;     /* Hero, encabezados, botones principales */
  --brand-secondary: #365942;   /* Barras de progreso, tarjetas secundarias, hover */
  --brand-accent: #F2D680;      /* Acentos, saldos e íconos SOLO sobre fondos oscuros */
  --brand-canvas: #F8F9F7;      /* Fondo general marfil suave */
  --brand-surface: #FFFFFF;     /* Tarjetas y superficies */
  --brand-border: #E5E7EB;      /* Bordes sutiles */
  --brand-text: #16241B;        /* Texto principal de alto contraste */
  --brand-text-muted: #526358;  /* Texto secundario */
}
```

> **Regla estricta de accesibilidad / contraste:** `--brand-accent` (`#F2D680`) **nunca** se utiliza como color de texto sobre fondo blanco (`#FFFFFF`) o marfil (`#F8F9F7`); queda reservado exclusivamente para fondos oscuros (`--brand-primary` o `--brand-secondary`).

---

## 3. Arquitectura de Carpetas

```text
loyalty-qr-mvp/
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vite.config.js
├── SPECS.md
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── config/
    │   └── tenantConfig.js          # Configuración multi-tenant (VIP Salón) y semilla inicial
    ├── context/
    │   └── LoyaltyContext.jsx       # Store global + persistencia localStorage + acciones CRUD y transacciones
    ├── services/
    │   └── storageRepository.js     # Capa de repositorio aislada (reemplazable por Supabase client)
    ├── utils/
    │   └── formatters.js            # Formato de fechas, puntos, moneda y resolución de payloads QR
    └── components/
        ├── common/
        │   ├── BrandLogo.jsx        # Logotipo tipográfico minimalista multi-tenant (reemplazable por SVG)
        │   ├── DemoRoleSwitcher.jsx # Selector flotante discreto (Cliente / Staff / Admin + Reset Demo)
        │   ├── MobileShell.jsx      # Contenedor móvil centrado en desktop para vistas Cliente y Staff
        │   └── Toast.jsx            # Notificaciones discretas de confirmación
        ├── client/
        │   ├── ClientView.jsx       # Contenedor principal de la Billetera del Cliente
        │   ├── ClientHero.jsx       # Cabecera #0A4021, saldo dorado y barra hacia la siguiente meta
        │   ├── ClientQrModal.jsx    # Modal blanco de alto contraste con QR único y código/teléfono
        │   ├── RewardsSection.jsx   # Tarjetas de premios desbloqueados vs. en progreso
        │   ├── HistoryTab.jsx       # Historial cronológico de puntos ganados y canjeados
        │   └── EarnGuideTab.jsx     # Catálogo informativo "¿Cómo ganar puntos?"
        ├── staff/
        │   ├── StaffView.jsx        # Contenedor operativo de Staff / Caja
        │   ├── QrScannerPanel.jsx   # Escáner html5-qrcode + fallback simulación / búsqueda por teléfono
        │   ├── EarnPointsTab.jsx    # Multi-selección de servicios + estilista + confirmación
        │   └── RedeemRewardTab.jsx  # Listado de premios costeables + confirmación de canje
        └── admin/
            ├── AdminView.jsx        # Panel responsive completo para la dueña del negocio
            ├── MetricsOverview.jsx  # KPIs (clientes, puntos emitidos, premios canjeados)
            ├── ServicesCrud.jsx     # Alta, edición y eliminación de servicios
            ├── RewardsCrud.jsx      # Alta, edición y eliminación de premios
            └── AuditLogTable.jsx    # Registro antifraude filtrable de todos los movimientos
```

---

## 4. Modelo de Datos (Supabase-Ready)

Todas las entidades incluyen `business_id` como clave de partición multi-tenant (compatible con Row Level Security / RLS en PostgreSQL/Supabase).

### 4.1 `businesses` (Tenant Config)
```json
{
  "id": "biz_vip_salon",
  "slug": "vip-salon",
  "name": "VIP Salón",
  "logo_primary": "VIP",
  "logo_secondary": "SALON",
  "currency_symbol": "$",
  "points_per_currency_unit": 1,
  "theme": {
    "primary": "#0A4021",
    "secondary": "#365942",
    "accent": "#F2D680",
    "canvas": "#F8F9F7",
    "surface": "#FFFFFF",
    "border": "#E5E7EB",
    "text": "#16241B"
  }
}
```

### 4.2 `services`
```json
{
  "id": "srv_corte",
  "business_id": "biz_vip_salon",
  "name": "Corte",
  "price": 25,
  "points": 25,
  "active": true,
  "created_at": "2026-11-01T10:00:00.000Z"
}
```

### 4.3 `rewards`
```json
{
  "id": "rwd_secado",
  "business_id": "biz_vip_salon",
  "name": "Secado Gratis",
  "points_required": 150,
  "description": "Canjeable en tu próxima visita por un servicio de secado completo.",
  "active": true,
  "created_at": "2026-11-01T10:00:00.000Z"
}
```

### 4.4 `customers`
```json
{
  "id": "cust_camila",
  "business_id": "biz_vip_salon",
  "full_name": "Camila Mendoza",
  "phone": "0414-555-0192",
  "member_code": "VIP-001",
  "points_balance": 180,
  "created_at": "2026-10-12T14:30:00.000Z"
}
```

### 4.5 `transactions` (Historial Cliente + Audit Log Antifraude)
```json
{
  "id": "tx_001",
  "business_id": "biz_vip_salon",
  "customer_id": "cust_camila",
  "customer_name": "Camila Mendoza",
  "customer_code": "VIP-001",
  "type": "earn",
  "items": ["Tinte", "Corte"],
  "summary": "Tinte + Corte",
  "points_delta": 90,
  "balance_after": 90,
  "stylist_name": "Valentina Ríos",
  "staff_name": "Caja Principal",
  "created_at": "2026-10-18T16:15:00.000Z"
}
```
> `type` acepta `"earn"` (suma de puntos por servicios) o `"redeem"` (canje de premio con `points_delta` negativo).

---

## 5. Flujos Principales

### Flujo A — Experiencia del Cliente (Billetera)
1. El cliente abre la app móvil y visualiza su saldo actual (`180 pts`) sobre el hero verde oscuro (`#0A4021`) junto al progreso hacia su siguiente meta no desbloqueada (`Pedicura Gratis — 200 pts`, faltan `20 pts`).
2. Al tocar **"Mostrar mi QR en caja"**, se abre un modal con fondo `#FFFFFF` de brillo/contraste óptimo que renderiza su código QR (`VIP-001`) junto a su identificador y número telefónico.
3. En **Premios disponibles**, distingue de inmediato los premios listos para canjear (`Secado Gratis`, `Manicura Gratis` con badge *"Listo para canjear"*) y el avance exacto de los demás premios.
4. Puede cambiar de pestaña a **Historial de movimientos** o **¿Cómo ganar puntos?** para revisar transparencia de puntos y catálogo actualizado en tiempo real desde Admin.

### Flujo B — Operación de Staff / Caja
1. El personal de caja abre la cámara QR (`html5-qrcode`) o usa el fallback **"Simular escaneo / Buscar por teléfono"** (permitiendo escanear con 1 clic a Camila Mendoza o buscar por teléfono/código/nombre).
2. Al identificar al cliente, se muestra su perfil y saldo vigente con dos pestañas operativas:
   - **Sumar puntos:** Selección múltiple de servicios realizados en la visita (ej. `Corte + Secado + Manicura = +55 pts`), selección opcional de estilista y confirmación inmediata.
   - **Canjear premio:** Lista los premios desbloqueados según el saldo real del cliente; al confirmar, descuenta los puntos atómicamente y registra el movimiento.
3. Cada transacción actualiza `customers.points_balance`, inserta un registro inmutable en `transactions` y persiste en `localStorage`.

### Flujo C — Administración y Control Antifraude (Dueña)
1. Visualiza métricas agregadas en vivo: **Total de clientes**, **Puntos emitidos** y **Premios canjeados**.
2. Gestiona el catálogo de **Servicios** (nombre, precio referencial y puntos) y **Premios** (nombre y puntos requeridos). Cualquier alta, edición o baja impacta al instante en las vistas de Cliente y Staff.
3. Audita el **Audit Log** con fecha/hora, cliente, acción, detalle de servicio/premio, puntos y estilista/cajero responsable, con filtros rápidos y búsqueda.
4. Puede usar el botón **"Resetear demo"** para restaurar los datos precargados de `VIP Salón` antes de una nueva demostración.

---

## 6. Ruta de Migración a Supabase
1. Reemplazar los métodos de `src/services/storageRepository.js` por llamadas al SDK `@supabase/supabase-js` filtrando cada query con `.eq('business_id', tenant.id)`.
2. Ejecutar las transacciones de suma/canje mediante funciones RPC en PostgreSQL (`earn_points`, `redeem_reward`) para atomicidad y seguridad antifraude.
3. Activar Supabase Auth + RLS por rol (`customer`, `staff`, `admin`) y resolver el tenant dinámicamente por subdominio o `slug` en URL.
