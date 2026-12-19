'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CookieConsentState, CookiePreferences, CookieConsentStatus } from '../types';

const DEFAULT_STORAGE_KEY = 'piar-cookie-consent';

const defaultPreferences: CookiePreferences = {
  necessary: true,
  analytics: false,
  marketing: false,
};

export const parseConsent = (raw: string | null): CookieConsentState | null => {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as CookieConsentState;
    if (
      !parsed?.preferences ||
      typeof parsed.updatedAt !== 'string' ||
      !Number.isFinite(Date.parse(parsed.updatedAt)) ||
      typeof parsed.preferences.analytics !== 'boolean' ||
      typeof parsed.preferences.marketing !== 'boolean'
    )
      return null;
    return {
      status: deriveStatus(parsed.preferences),
      preferences: {
        necessary: true,
        analytics: parsed.preferences.analytics,
        marketing: parsed.preferences.marketing,
      },
      updatedAt: parsed.updatedAt,
    };
  } catch {
    return null;
  }
};

const deriveStatus = (preferences: CookiePreferences): CookieConsentStatus => {
  if (preferences.analytics && preferences.marketing) return 'accepted';
  if (!preferences.analytics && !preferences.marketing) return 'rejected';
  return 'custom';
};

const normalizePreferences = (preferences: Partial<CookiePreferences>): CookiePreferences => ({
  necessary: true,
  analytics: preferences.analytics === true,
  marketing: preferences.marketing === true,
});

export interface UseCookieConsentOptions {
  storageKey?: string;
}

export const useCookieConsent = (options: UseCookieConsentOptions = {}) => {
  const storageKey = options.storageKey ?? DEFAULT_STORAGE_KEY;
  const [consent, setConsent] = useState<CookieConsentState | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    try {
      setConsent(parseConsent(globalThis.localStorage.getItem(storageKey)));
    } catch {
      setConsent(null);
    }
    setIsReady(true);
  }, [storageKey]);

  const updateConsent = useCallback(
    (preferences: CookiePreferences) => {
      const next: CookieConsentState = {
        status: deriveStatus(preferences),
        preferences,
        updatedAt: new Date().toISOString(),
      };
      setConsent(next);
      try {
        globalThis.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Keep the user's choice for this page when browser storage is unavailable.
      }
    },
    [storageKey],
  );

  const acceptAll = useCallback(() => {
    updateConsent({ necessary: true, analytics: true, marketing: true });
  }, [updateConsent]);

  const rejectAll = useCallback(() => {
    updateConsent({ necessary: true, analytics: false, marketing: false });
  }, [updateConsent]);

  const savePreferences = useCallback(
    (preferences: Partial<CookiePreferences>) => {
      updateConsent(normalizePreferences(preferences));
    },
    [updateConsent],
  );

  const value = useMemo(
    () => ({
      isReady,
      consent,
      defaultPreferences,
      acceptAll,
      rejectAll,
      savePreferences,
    }),
    [isReady, consent, acceptAll, rejectAll, savePreferences],
  );

  return value;
};
