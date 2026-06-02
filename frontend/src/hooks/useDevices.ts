import { useState, useEffect, useCallback } from 'react';
import { devicesApi } from '../api/devices';
import type { DeviceSummary } from '../types';

interface UseDevicesResult {
  devices: DeviceSummary[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useDevices(autoRefreshMs = 30_000): UseDevicesResult {
  const [devices, setDevices] = useState<DeviceSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshCount, setRefreshCount] = useState(0);

  const refresh = useCallback(() => {
    setRefreshCount(c => c + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;

    const doFetch = async () => {
      try {
        const data = await devicesApi.list();
        if (!cancelled) {
          setDevices(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Failed to load devices');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    doFetch();

    if (autoRefreshMs > 0) {
      const interval = setInterval(doFetch, autoRefreshMs);
      return () => { cancelled = true; clearInterval(interval); };
    }

    return () => { cancelled = true; };
  }, [refreshCount, autoRefreshMs]);

  return { devices, loading, error, refresh };
}