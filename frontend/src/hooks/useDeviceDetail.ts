import { useState, useEffect, useCallback } from 'react';
import { devicesApi } from '../api/devices';
import type { DeviceDetail } from '../types';

interface UseDeviceDetailResult {
  device: DeviceDetail | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export function useDeviceDetail(id: string): UseDeviceDetailResult {
  const [device, setDevice] = useState<DeviceDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      const data = await devicesApi.get(id);
      setDevice(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load device');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  return { device, loading, error, refresh: fetch };
}
