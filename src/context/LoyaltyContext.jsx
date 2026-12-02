import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TENANT_CONFIG } from '../config/tenantConfig';
import { storageRepository } from '../services/storageRepository';
import { generateEntityId, normalizeQuery } from '../utils/formatters';

const LoyaltyContext = createContext(null);

export function LoyaltyProvider({ children }) {
  const tenant = TENANT_CONFIG;
  const [state, setState] = useState(() => storageRepository.loadState(tenant));
  const [activeRole, setActiveRole] = useState('client'); // 'client' | 'staff' | 'admin'
  const [toast, setToast] = useState(null);

  // Inject multi-tenant CSS variables dynamically onto :root
  useEffect(() => {
    const root = document.documentElement;
    Object.entries(tenant.theme).forEach(([cssVar, value]) => {
      root.style.setProperty(cssVar, value);
    });
    document.title = `${tenant.name} — ${tenant.programName}`;
  }, [tenant]);

  // Persist every state change immediately to localStorage
  useEffect(() => {
    storageRepository.saveState(state, tenant);
  }, [state, tenant]);

  const showToast = useCallback((message, tone = 'success') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((current) => (current && current.id === id ? null : current));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  // --- Queries / Selectors ---
  const activeCustomer = useMemo(() => {
    return (
      state.customers.find((c) => c.id === state.activeCustomerId) ||
      state.customers[0] ||
      null
    );
  }, [state.customers, state.activeCustomerId]);

  const findCustomerByLookup = useCallback(
    (query) => {
      const normalized = normalizeQuery(query);
      if (!normalized) return null;
      return (
        state.customers.find((c) => {
          return (
            normalizeQuery(c.member_code) === normalized ||
            normalizeQuery(c.phone) === normalized ||
            normalizeQuery(c.id) === normalized
          );
        }) ||
        state.customers.find(
          (c) =>
            normalizeQuery(c.phone).includes(normalized) ||
            normalizeQuery(c.full_name).includes(normalized) ||
            normalizeQuery(c.member_code).includes(normalized)
        ) ||
        null
      );
    },
    [state.customers]
  );

  // --- Transactions (Staff Operations) ---
  const earnPoints = useCallback(
    ({ customerId, serviceIds, stylistName = '', staffName = tenant.defaultCashierLabel }) => {
      const selectedServices = state.services.filter((s) => serviceIds.includes(s.id));
      if (!selectedServices.length) {
        return { ok: false, error: 'Selecciona al menos un servicio.' };
      }

      const targetCustomer = state.customers.find((c) => c.id === customerId);
      if (!targetCustomer) {
        return { ok: false, error: 'Cliente no encontrado.' };
      }

      const totalPoints = selectedServices.reduce((acc, s) => acc + Number(s.points || 0), 0);
      const newBalance = targetCustomer.points_balance + totalPoints;
      const summary = selectedServices.map((s) => s.name).join(' + ');

      const newTx = {
        id: generateEntityId('tx'),
        business_id: tenant.id,
        customer_id: targetCustomer.id,
        customer_name: targetCustomer.full_name,
        customer_code: targetCustomer.member_code,
        type: 'earn',
        items: selectedServices.map((s) => s.name),
        summary,
        points_delta: totalPoints,
        balance_after: newBalance,
        stylist_name: stylistName || 'No asignado',
        staff_name: staffName || tenant.defaultCashierLabel,
        created_at: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === targetCustomer.id ? { ...c, points_balance: newBalance } : c
        ),
        transactions: [newTx, ...prev.transactions],
      }));

      showToast(
        `+${totalPoints} ${tenant.points.unitShort} sumados a ${targetCustomer.full_name}`
      );
      return { ok: true, transaction: newTx, newBalance };
    },
    [state.services, state.customers, tenant, showToast]
  );

  const redeemReward = useCallback(
    ({ customerId, rewardId, stylistName = '', staffName = tenant.defaultCashierLabel }) => {
      const reward = state.rewards.find((r) => r.id === rewardId);
      if (!reward) {
        return { ok: false, error: 'Premio no encontrado.' };
      }

      const targetCustomer = state.customers.find((c) => c.id === customerId);
      if (!targetCustomer) {
        return { ok: false, error: 'Cliente no encontrado.' };
      }

      const cost = Number(reward.points_required || 0);
      if (targetCustomer.points_balance < cost) {
        return { ok: false, error: 'Saldo insuficiente para canjear este premio.' };
      }

      const newBalance = targetCustomer.points_balance - cost;

      const newTx = {
        id: generateEntityId('tx'),
        business_id: tenant.id,
        customer_id: targetCustomer.id,
        customer_name: targetCustomer.full_name,
        customer_code: targetCustomer.member_code,
        type: 'redeem',
        items: [reward.name],
        summary: `Canje: ${reward.name}`,
        points_delta: -cost,
        balance_after: newBalance,
        stylist_name: stylistName || 'Caja',
        staff_name: staffName || tenant.defaultCashierLabel,
        created_at: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        customers: prev.customers.map((c) =>
          c.id === targetCustomer.id ? { ...c, points_balance: newBalance } : c
        ),
        transactions: [newTx, ...prev.transactions],
      }));

      showToast(
        `Premio "${reward.name}" canjeado para ${targetCustomer.full_name}`
      );
      return { ok: true, transaction: newTx, newBalance };
    },
    [state.rewards, state.customers, tenant, showToast]
  );

  // --- Admin CRUD: Services ---
  const addService = useCallback(
    ({ name, price, points }) => {
      const cleanName = String(name || '').trim();
      const numPrice = Math.max(0, Number(price) || 0);
      const numPoints = Math.max(1, Number(points) || Math.round(numPrice * tenant.points.ratePerCurrencyUnit));
      if (!cleanName) return;

      const newService = {
        id: generateEntityId('srv'),
        business_id: tenant.id,
        name: cleanName,
        price: numPrice,
        points: numPoints,
        active: true,
        created_at: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        services: [...prev.services, newService],
      }));
      showToast(`Servicio "${cleanName}" agregado al catálogo`);
    },
    [tenant, showToast]
  );

  const updateService = useCallback(
    (id, { name, price, points }) => {
      const cleanName = String(name || '').trim();
      if (!cleanName) return;
      const numPrice = Math.max(0, Number(price) || 0);
      const numPoints = Math.max(1, Number(points) || 1);

      setState((prev) => ({
        ...prev,
        services: prev.services.map((s) =>
          s.id === id ? { ...s, name: cleanName, price: numPrice, points: numPoints } : s
        ),
      }));
      showToast(`Servicio "${cleanName}" actualizado`);
    },
    [showToast]
  );

  const deleteService = useCallback(
    (id) => {
      const existing = state.services.find((s) => s.id === id);
      setState((prev) => ({
        ...prev,
        services: prev.services.filter((s) => s.id !== id),
      }));
      if (existing) {
        showToast(`Servicio "${existing.name}" eliminado`, 'info');
      }
    },
    [state.services, showToast]
  );

  // --- Admin CRUD: Rewards ---
  const addReward = useCallback(
    ({ name, points_required, description = '' }) => {
      const cleanName = String(name || '').trim();
      const reqPoints = Math.max(1, Number(points_required) || 1);
      if (!cleanName) return;

      const newReward = {
        id: generateEntityId('rwd'),
        business_id: tenant.id,
        name: cleanName,
        points_required: reqPoints,
        description:
          String(description || '').trim() ||
          `Canjeable en caja al acumular ${reqPoints} ${tenant.points.unitShort}.`,
        active: true,
        created_at: new Date().toISOString(),
      };

      setState((prev) => ({
        ...prev,
        rewards: [...prev.rewards, newReward].sort(
          (a, b) => a.points_required - b.points_required
        ),
      }));
      showToast(`Premio "${cleanName}" creado`);
    },
    [tenant, showToast]
  );

  const updateReward = useCallback(
    (id, { name, points_required, description }) => {
      const cleanName = String(name || '').trim();
      const reqPoints = Math.max(1, Number(points_required) || 1);
      if (!cleanName) return;

      setState((prev) => ({
        ...prev,
        rewards: prev.rewards
          .map((r) =>
            r.id === id
              ? {
                  ...r,
                  name: cleanName,
                  points_required: reqPoints,
                  description:
                    description !== undefined ? String(description).trim() : r.description,
                }
              : r
          )
          .sort((a, b) => a.points_required - b.points_required),
      }));
      showToast(`Premio "${cleanName}" actualizado`);
    },
    [showToast]
  );

  const deleteReward = useCallback(
    (id) => {
      const existing = state.rewards.find((r) => r.id === id);
      setState((prev) => ({
        ...prev,
        rewards: prev.rewards.filter((r) => r.id !== id),
      }));
      if (existing) {
        showToast(`Premio "${existing.name}" eliminado`, 'info');
      }
    },
    [state.rewards, showToast]
  );

  // --- Reset Demo ---
  const resetDemo = useCallback(() => {
    const seeded = storageRepository.resetState(tenant);
    setState(seeded);
    showToast('Demo restablecida a los datos iniciales', 'info');
  }, [tenant, showToast]);

  // --- Computed Metrics ---
  const metrics = useMemo(() => {
    const totalCustomers = state.customers.length;
    const totalPointsIssued = state.transactions
      .filter((t) => t.type === 'earn')
      .reduce((sum, t) => sum + Number(t.points_delta || 0), 0);
    const totalRewardsRedeemed = state.transactions.filter((t) => t.type === 'redeem').length;
    const totalActivePoints = state.customers.reduce(
      (sum, c) => sum + Number(c.points_balance || 0),
      0
    );

    return {
      totalCustomers,
      totalPointsIssued,
      totalRewardsRedeemed,
      totalActivePoints,
    };
  }, [state.customers, state.transactions]);

  const value = useMemo(
    () => ({
      tenant,
      activeRole,
      setActiveRole,
      services: state.services,
      rewards: state.rewards,
      customers: state.customers,
      transactions: state.transactions,
      activeCustomer,
      metrics,
      toast,
      showToast,
      dismissToast,
      findCustomerByLookup,
      earnPoints,
      redeemReward,
      addService,
      updateService,
      deleteService,
      addReward,
      updateReward,
      deleteReward,
      resetDemo,
    }),
    [
      tenant,
      activeRole,
      state.services,
      state.rewards,
      state.customers,
      state.transactions,
      activeCustomer,
      metrics,
      toast,
      showToast,
      dismissToast,
      findCustomerByLookup,
      earnPoints,
      redeemReward,
      addService,
      updateService,
      deleteService,
      addReward,
      updateReward,
      deleteReward,
      resetDemo,
    ]
  );

  return <LoyaltyContext.Provider value={value}>{children}</LoyaltyContext.Provider>;
}

export function useLoyalty() {
  const ctx = useContext(LoyaltyContext);
  if (!ctx) {
    throw new Error('useLoyalty must be used within a LoyaltyProvider');
  }
  return ctx;
}
