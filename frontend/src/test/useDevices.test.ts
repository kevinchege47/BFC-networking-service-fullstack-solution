import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { useDevices } from '../hooks/useDevices';
import * as api from '../api/devices';

vi.mock('../api/devices');
const mockList = vi.mocked(api.devicesApi.list);

describe('useDevices', () => {
  beforeEach(() => { vi.clearAllMocks(); });
  it('fetches devices on mount', async () => {
    const devices = [{ id: '1', name: 'Router A', stale: false } as never];
    mockList.mockResolvedValue(devices);

    const { result } = renderHook(() => useDevices(0));
    expect(result.current.loading).toBe(true);

    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.devices).toEqual(devices);
    expect(result.current.error).toBeNull();
  });

  it('sets error on failure', async () => {
    mockList.mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useDevices(0));
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.error).toBe('Network error');
    expect(result.current.devices).toEqual([]);
  });

  it('refresh re-fetches devices', async () => {
    mockList.mockResolvedValue([]);
    const { result } = renderHook(() => useDevices(0));
    await waitFor(() => expect(result.current.loading).toBe(false));

    const updated = [{ id: '2', name: 'Switch B' } as never];
    mockList.mockResolvedValue(updated);
    await act(async () => { result.current.refresh(); });

    await waitFor(() => expect(result.current.devices).toEqual(updated));
  });

  it('clears error on successful refresh', async () => {
    mockList.mockRejectedValueOnce(new Error('fail'));
    const { result } = renderHook(() => useDevices(0));
    await waitFor(() => expect(result.current.error).toBe('fail'));

    mockList.mockResolvedValue([]);
    await act(async () => { result.current.refresh(); });
    await waitFor(() => expect(result.current.error).toBeNull());
  });
});