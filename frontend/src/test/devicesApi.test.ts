import { describe, it, expect, vi, beforeEach } from 'vitest';
import { devicesApi, ApiError } from '../api/devices';

const mockFetch = vi.fn();
vi.stubGlobal('fetch', mockFetch);

function mockOk(data: unknown, status = 200) {
  mockFetch.mockResolvedValueOnce({
    ok: true,
    status,
    json: async () => data,
  });
}

function mockError(status: number, body: unknown) {
  mockFetch.mockResolvedValueOnce({
    ok: false,
    status,
    json: async () => body,
  });
}

describe('devicesApi', () => {
  beforeEach(() => mockFetch.mockClear());

  describe('list', () => {
    it('calls GET /api/devices and returns data', async () => {
      const devices = [{ id: '1', name: 'Router A' }];
      mockOk(devices);
      const result = await devicesApi.list();
      expect(result).toEqual(devices);
      expect(mockFetch).toHaveBeenCalledWith('/api/devices', expect.objectContaining({}));
    });
  });

  describe('get', () => {
    it('calls GET /api/devices/:id', async () => {
      const device = { id: '1', name: 'Router A', recentReports: [] };
      mockOk(device);
      const result = await devicesApi.get('1');
      expect(result).toEqual(device);
    });

    it('throws ApiError on 404', async () => {
      mockError(404, { detail: 'Device not found with id: bad-id' });
      await expect(devicesApi.get('bad-id')).rejects.toThrow(ApiError);
    });
  });

  describe('register', () => {
    it('calls POST /api/devices with payload', async () => {
      const created = { id: 'new-1', name: 'Switch B' };
      mockOk(created, 201);
      const result = await devicesApi.register({
        name: 'Switch B', deviceType: 'SWITCH', hostname: '10.0.0.1', location: 'DC1',
      });
      expect(result).toEqual(created);
      expect(mockFetch).toHaveBeenCalledWith('/api/devices', expect.objectContaining({ method: 'POST' }));
    });

    it('throws ApiError on 409 conflict', async () => {
      mockError(409, { detail: "A device with hostname '10.0.0.1' is already registered" });
      await expect(
        devicesApi.register({ name: 'X', deviceType: 'ROUTER', hostname: '10.0.0.1', location: 'Y' })
      ).rejects.toThrow(ApiError);
    });
  });

  describe('submitStatus', () => {
    it('calls POST /api/devices/:id/status', async () => {
      const report = { id: 'r1', status: 'ONLINE', reportedAt: new Date().toISOString() };
      mockOk(report, 201);
      const result = await devicesApi.submitStatus('device-1', { status: 'ONLINE' });
      expect(result).toEqual(report);
      expect(mockFetch).toHaveBeenCalledWith(
        '/api/devices/device-1/status',
        expect.objectContaining({ method: 'POST' })
      );
    });

    it('throws ApiError on 404 for unknown device', async () => {
      mockError(404, { detail: 'Device not found with id: unknown' });
      await expect(devicesApi.submitStatus('unknown', { status: 'OFFLINE' })).rejects.toThrow(ApiError);
    });
  });

  describe('ApiError', () => {
    it('carries status and message', async () => {
      mockError(404, { detail: 'Not found' });
      try {
        await devicesApi.get('x');
      } catch (e) {
        expect(e).toBeInstanceOf(ApiError);
        expect((e as ApiError).status).toBe(404);
        expect((e as ApiError).message).toBe('Not found');
      }
    });
  });
});
