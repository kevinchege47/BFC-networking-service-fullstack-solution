import type {
  DeviceSummary,
  DeviceDetail,
  RegisterDeviceRequest,
  SubmitStatusReportRequest,
  StatusReport,
} from '../types';

const BASE_URL = '/api';

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  });

  if (!res.ok) {
    const error = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new ApiError(res.status, error.detail ?? error.title ?? 'Unknown error', error);
  }

  // 204 No Content
  if (res.status === 204) return undefined as T;

  return res.json();
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

export const devicesApi = {
  list: (): Promise<DeviceSummary[]> => request('/devices'),

  get: (id: string): Promise<DeviceDetail> => request(`/devices/${id}`),

  register: (payload: RegisterDeviceRequest): Promise<DeviceSummary> =>
    request('/devices', { method: 'POST', body: JSON.stringify(payload) }),

  submitStatus: (deviceId: string, payload: SubmitStatusReportRequest): Promise<StatusReport> =>
    request(`/devices/${deviceId}/status`, { method: 'POST', body: JSON.stringify(payload) }),
};
