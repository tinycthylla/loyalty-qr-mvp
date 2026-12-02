/**
 * Isolated persistence layer backed by localStorage for the MVP.
 * Designed around `business_id` partitioning so it can later be swapped
 * for Supabase queries/RPCs without changing UI or context contracts.
 */

import { createInitialSeedData, TENANT_CONFIG } from '../config/tenantConfig';

export const storageRepository = {
  loadState(tenant = TENANT_CONFIG) {
    try {
      const raw = window.localStorage.getItem(tenant.storageKey);
      if (!raw) {
        const seeded = createInitialSeedData(tenant);
        this.saveState(seeded, tenant);
        return seeded;
      }

      const parsed = JSON.parse(raw);
      if (
        !parsed ||
        parsed.business_id !== tenant.id ||
        !Array.isArray(parsed.services) ||
        !Array.isArray(parsed.rewards) ||
        !Array.isArray(parsed.customers) ||
        !Array.isArray(parsed.transactions)
      ) {
        const seeded = createInitialSeedData(tenant);
        this.saveState(seeded, tenant);
        return seeded;
      }

      return parsed;
    } catch {
      return createInitialSeedData(tenant);
    }
  },

  saveState(state, tenant = TENANT_CONFIG) {
    try {
      window.localStorage.setItem(tenant.storageKey, JSON.stringify(state));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  },

  resetState(tenant = TENANT_CONFIG) {
    const seeded = createInitialSeedData(tenant);
    this.saveState(seeded, tenant);
    return seeded;
  },
};
