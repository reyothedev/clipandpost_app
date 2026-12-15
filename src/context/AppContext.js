'use client';

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from 'react';
import {
  getConnectedAccount,
  seedConnectedAccountCache,
} from '@/services/instagram/instagramService';

const AppContext = createContext({
  userEmail: '',
  instagramStatus: null,
  accounts: [],
  refreshInstagramStatus: async () => null,
});

export function AppProvider({
  children,
  userEmail = '',
  initialInstagramStatus = null,
}) {
  const [overrideStatus, setOverrideStatus] = useState(null);

  if (typeof window !== 'undefined' && initialInstagramStatus) {
    seedConnectedAccountCache(initialInstagramStatus);
  }

  useEffect(() => {
    if (initialInstagramStatus) {
      seedConnectedAccountCache(initialInstagramStatus);
    }
  }, [initialInstagramStatus]);

  const refreshInstagramStatus = useCallback(async () => {
    const fresh = await getConnectedAccount({ force: true });
    setOverrideStatus(fresh);
    return fresh;
  }, []);

  const instagramStatus = overrideStatus ?? initialInstagramStatus;

  const accounts = useMemo(() => {
    if (Array.isArray(instagramStatus?.accounts)) return instagramStatus.accounts;
    return instagramStatus?.account ? [instagramStatus.account] : [];
  }, [instagramStatus]);

  const value = useMemo(
    () => ({
      userEmail,
      instagramStatus,
      accounts,
      refreshInstagramStatus,
    }),
    [userEmail, instagramStatus, accounts, refreshInstagramStatus]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  return useContext(AppContext);
}
