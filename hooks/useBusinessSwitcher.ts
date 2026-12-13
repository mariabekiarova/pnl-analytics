"use client";

import { useState, useSyncExternalStore } from "react";
import { emitLocalStorageChange, readLocalStorage, subscribeLocalStorage } from "../lib/local-storage-sync";

export type Business = {
  id: string;
  name: string;
};

const LS_KEY = "pnl_businesses_v1";
const ACTIVE_KEY = "pnl_active_business_v1";
const FREE_LIMIT = 1;
const MAX_LIMIT = 3;

const DEFAULT_BUSINESS: Business = { id: "default", name: "My Business" };

type BusinessSnapshot = {
  businesses: Business[];
  activeId: string;
};

const DEFAULT_SNAPSHOT: BusinessSnapshot = {
  businesses: [DEFAULT_BUSINESS],
  activeId: DEFAULT_BUSINESS.id,
};

let cachedBusinessSnapshot: BusinessSnapshot = DEFAULT_SNAPSHOT;

function areBusinessesEqual(left: Business[], right: Business[]) {
  if (left.length !== right.length) return false;
  return left.every((business, index) => {
    const other = right[index];
    return business.id === other?.id && business.name === other?.name;
  });
}

function getBusinessSnapshot(): BusinessSnapshot {
  const businesses = readLocalStorage<Business[]>(
    LS_KEY,
    DEFAULT_SNAPSHOT.businesses,
    (raw) => JSON.parse(raw) as Business[]
  );
  const activeId = readLocalStorage<string>(ACTIVE_KEY, DEFAULT_SNAPSHOT.activeId);
  const normalizedBusinesses = businesses.length > 0 ? businesses : DEFAULT_SNAPSHOT.businesses;

  if (
    cachedBusinessSnapshot.activeId === activeId &&
    areBusinessesEqual(cachedBusinessSnapshot.businesses, normalizedBusinesses)
  ) {
    return cachedBusinessSnapshot;
  }

  cachedBusinessSnapshot = {
    businesses: normalizedBusinesses,
    activeId,
  };

  return cachedBusinessSnapshot;
}

export function useBusinessSwitcher() {
  const snapshot = useSyncExternalStore<BusinessSnapshot>(
    (onChange) => subscribeLocalStorage(onChange, [LS_KEY, ACTIVE_KEY]),
    getBusinessSnapshot,
    () => DEFAULT_SNAPSHOT
  );
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const businesses = snapshot.businesses;
  const activeId = snapshot.activeId;

  const persist = (list: Business[]) => {
    localStorage.setItem(LS_KEY, JSON.stringify(list));
    emitLocalStorageChange(LS_KEY);
  };

  const setActiveBusiness = (id: string) => {
    localStorage.setItem(ACTIVE_KEY, id);
    emitLocalStorageChange(ACTIVE_KEY);
  };

  const addBusiness = (name: string) => {
    if (businesses.length >= FREE_LIMIT) {
      setShowUpgradeModal(true);
      return;
    }
    if (businesses.length >= MAX_LIMIT) return;

    const newBusiness: Business = { id: `biz_${Date.now()}`, name };
    const nextBusinesses = [...businesses, newBusiness];
    persist(nextBusinesses);
    setActiveBusiness(newBusiness.id);
  };

  const renameBusiness = (id: string, name: string) => {
    persist(businesses.map((business) => (business.id === id ? { ...business, name } : business)));
  };

  const activeBusiness =
    businesses.find((business) => business.id === activeId) ??
    businesses[0] ??
    DEFAULT_BUSINESS;

  return {
    businesses,
    activeBusiness,
    setActiveBusiness,
    addBusiness,
    renameBusiness,
    showUpgradeModal,
    setShowUpgradeModal,
    canAddMore: businesses.length < MAX_LIMIT,
  };
}
