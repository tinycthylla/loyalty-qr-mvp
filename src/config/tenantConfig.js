/**
 * Multi-tenant configuration for the active business.
 * All branding, copy, theme CSS variables, stylists, and initial seed data
 * live here so zero business-specific values are hardcoded in UI components.
 *
 * All entities include `business_id` to enable a direct migration to Supabase
 * with Row Level Security (RLS) without rewriting application logic.
 */

const BUSINESS_ID = 'biz_vip_salon';

const daysAgoIso = (days, hoursOffset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(d.getHours() - hoursOffset);
  return d.toISOString();
};

export const TENANT_CONFIG = {
  id: BUSINESS_ID,
  slug: 'vip-salon',
  name: 'VIP Salón',
  programName: 'Club de Puntos',
  tagline: 'Cada visita suma hacia tu próximo servicio de cortesía.',
  logo: {
    primary: 'VIP',
    secondary: 'SALON',
    svgUrl: null, // Replace with an SVG URL or asset when ready
  },
  currency: {
    code: 'USD',
    symbol: '$',
  },
  points: {
    unitShort: 'pts',
    unitSingular: 'pt',
    unitPlural: 'puntos',
    ratePerCurrencyUnit: 1,
    ruleBadge: '$1 = 1 punto',
  },
  defaultCashierLabel: 'Caja Principal',
  storageKey: `loyalty_qr_mvp_${BUSINESS_ID}_v1`,
  theme: {
    '--brand-primary': '#0A4021',
    '--brand-secondary': '#365942',
    '--brand-accent': '#F2D680',
    '--brand-canvas': '#F8F9F7',
    '--brand-surface': '#FFFFFF',
    '--brand-border': '#E5E7EB',
    '--brand-text': '#16241B',
    '--brand-text-muted': '#526358',
  },
  copy: {
    clientGreetingPrefix: 'Hola,',
    clientBalanceLabel: 'Saldo disponible',
    clientQrButton: 'Mostrar mi QR en caja',
    clientQrHelper: 'Presenta este código al finalizar tu visita para acumular puntos o canjear un premio.',
    clientRewardsHeading: 'Premios disponibles',
    clientUnlockedBadge: 'Listo para canjear',
    clientEarnIntro:
      'Acumula puntos automáticamente en cada visita. Por cada dólar en servicios sumas 1 punto directo a tu billetera.',
    staffHeaderSubtitle: 'Terminal de Caja y Fidelidad',
    staffScannerHint: 'Apunta la cámara al QR de la billetera del cliente',
    staffFallbackButton: 'Simular escaneo / Buscar por teléfono',
    adminTitle: 'Panel de Control',
    adminSubtitle: 'Gestión del programa de puntos, catálogo y auditoría en tiempo real',
  },
  stylists: [
    { id: 'sty_valentina', business_id: BUSINESS_ID, name: 'Valentina Ríos', specialty: 'Color & Estilismo' },
    { id: 'sty_sofia', business_id: BUSINESS_ID, name: 'Sofía Morales', specialty: 'Corte & Secado' },
    { id: 'sty_andrea', business_id: BUSINESS_ID, name: 'Andrea Castro', specialty: 'Manicura & Pedicura' },
    { id: 'sty_carlos', business_id: BUSINESS_ID, name: 'Carlos Méndez', specialty: 'Estilista Senior' },
  ],
};

export function createInitialSeedData(tenant = TENANT_CONFIG) {
  const business_id = tenant.id;

  const services = [
    {
      id: 'srv_secado',
      business_id,
      name: 'Secado',
      price: 15,
      points: 15,
      active: true,
      created_at: daysAgoIso(45),
    },
    {
      id: 'srv_manicura',
      business_id,
      name: 'Manicura',
      price: 15,
      points: 15,
      active: true,
      created_at: daysAgoIso(45),
    },
    {
      id: 'srv_pedicura',
      business_id,
      name: 'Pedicura',
      price: 20,
      points: 20,
      active: true,
      created_at: daysAgoIso(45),
    },
    {
      id: 'srv_corte',
      business_id,
      name: 'Corte',
      price: 25,
      points: 25,
      active: true,
      created_at: daysAgoIso(45),
    },
    {
      id: 'srv_tinte',
      business_id,
      name: 'Tinte',
      price: 65,
      points: 65,
      active: true,
      created_at: daysAgoIso(45),
    },
  ];

  const rewards = [
    {
      id: 'rwd_secado_gratis',
      business_id,
      name: 'Secado Gratis',
      points_required: 150,
      description: 'Sesión completa de secado y acabado profesional de cortesía.',
      active: true,
      created_at: daysAgoIso(45),
    },
    {
      id: 'rwd_manicura_gratis',
      business_id,
      name: 'Manicura Gratis',
      points_required: 150,
      description: 'Servicio de manicura clásica o semipermanente sin costo.',
      active: true,
      created_at: daysAgoIso(45),
    },
    {
      id: 'rwd_pedicura_gratis',
      business_id,
      name: 'Pedicura Gratis',
      points_required: 200,
      description: 'Pedicura spa completa canjeable en tu próxima cita.',
      active: true,
      created_at: daysAgoIso(45),
    },
    {
      id: 'rwd_corte_gratis',
      business_id,
      name: 'Corte Gratis',
      points_required: 250,
      description: 'Corte personalizado con asesoría de estilista.',
      active: true,
      created_at: daysAgoIso(45),
    },
    {
      id: 'rwd_tinte_gratis',
      business_id,
      name: 'Tinte Completo Gratis',
      points_required: 600,
      description: 'Coloración completa de lujo con tratamiento protector.',
      active: true,
      created_at: daysAgoIso(45),
    },
  ];

  const customers = [
    {
      id: 'cust_camila',
      business_id,
      full_name: 'Camila Mendoza',
      phone: '0414-555-0192',
      member_code: 'VIP-001',
      points_balance: 180,
      created_at: daysAgoIso(32),
    },
    {
      id: 'cust_sofia',
      business_id,
      full_name: 'Sofía Herrera',
      phone: '0424-555-0317',
      member_code: 'VIP-002',
      points_balance: 165,
      created_at: daysAgoIso(28),
    },
    {
      id: 'cust_valeria',
      business_id,
      full_name: 'Valeria Navarro',
      phone: '0412-555-0248',
      member_code: 'VIP-003',
      points_balance: 90,
      created_at: daysAgoIso(19),
    },
  ];

  // Camila Mendoza has exact balance 180 pts and 3 prior movements (90 + 65 + 25 = 180).
  const transactions = [
    {
      id: 'tx_demo_001',
      business_id,
      customer_id: 'cust_camila',
      customer_name: 'Camila Mendoza',
      customer_code: 'VIP-001',
      type: 'earn',
      items: ['Corte'],
      summary: 'Corte',
      points_delta: 25,
      balance_after: 180,
      stylist_name: 'Sofía Morales',
      staff_name: tenant.defaultCashierLabel,
      created_at: daysAgoIso(2, 3),
    },
    {
      id: 'tx_demo_002',
      business_id,
      customer_id: 'cust_sofia',
      customer_name: 'Sofía Herrera',
      customer_code: 'VIP-002',
      type: 'redeem',
      items: ['Secado Gratis'],
      summary: 'Canje: Secado Gratis',
      points_delta: -150,
      balance_after: 165,
      stylist_name: 'Sofía Morales',
      staff_name: tenant.defaultCashierLabel,
      created_at: daysAgoIso(4, 1),
    },
    {
      id: 'tx_demo_003',
      business_id,
      customer_id: 'cust_camila',
      customer_name: 'Camila Mendoza',
      customer_code: 'VIP-001',
      type: 'earn',
      items: ['Tinte'],
      summary: 'Tinte',
      points_delta: 65,
      balance_after: 155,
      stylist_name: 'Valentina Ríos',
      staff_name: tenant.defaultCashierLabel,
      created_at: daysAgoIso(9, 5),
    },
    {
      id: 'tx_demo_004',
      business_id,
      customer_id: 'cust_valeria',
      customer_name: 'Valeria Navarro',
      customer_code: 'VIP-003',
      type: 'earn',
      items: ['Tinte', 'Corte'],
      summary: 'Tinte + Corte',
      points_delta: 90,
      balance_after: 90,
      stylist_name: 'Carlos Méndez',
      staff_name: tenant.defaultCashierLabel,
      created_at: daysAgoIso(11, 2),
    },
    {
      id: 'tx_demo_005',
      business_id,
      customer_id: 'cust_sofia',
      customer_name: 'Sofía Herrera',
      customer_code: 'VIP-002',
      type: 'earn',
      items: ['Tinte', 'Corte', 'Pedicura'],
      summary: 'Tinte + Corte + Pedicura',
      points_delta: 110,
      balance_after: 315,
      stylist_name: 'Valentina Ríos',
      staff_name: tenant.defaultCashierLabel,
      created_at: daysAgoIso(13, 4),
    },
    {
      id: 'tx_demo_006',
      business_id,
      customer_id: 'cust_camila',
      customer_name: 'Camila Mendoza',
      customer_code: 'VIP-001',
      type: 'earn',
      items: ['Tinte', 'Corte'],
      summary: 'Tinte + Corte',
      points_delta: 90,
      balance_after: 90,
      stylist_name: 'Valentina Ríos',
      staff_name: tenant.defaultCashierLabel,
      created_at: daysAgoIso(18, 2),
    },
    {
      id: 'tx_demo_007',
      business_id,
      customer_id: 'cust_sofia',
      customer_name: 'Sofía Herrera',
      customer_code: 'VIP-002',
      type: 'earn',
      items: ['Tinte', 'Corte', 'Manicura', 'Pedicura', 'Tinte', 'Secado'],
      summary: 'Visitas acumuladas (Color & Spa)',
      points_delta: 205,
      balance_after: 205,
      stylist_name: 'Andrea Castro',
      staff_name: tenant.defaultCashierLabel,
      created_at: daysAgoIso(24, 1),
    },
  ];

  return {
    business_id,
    activeCustomerId: 'cust_camila',
    services,
    rewards,
    customers,
    transactions,
  };
}
