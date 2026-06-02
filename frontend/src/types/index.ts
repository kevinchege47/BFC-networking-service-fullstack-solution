export type DeviceType = 'CPE' | 'ROUTER' | 'SWITCH' | 'ACCESS_POINT' | 'FIREWALL' | 'ONT' | 'OTHER';

export type DeviceStatus = 'ONLINE' | 'OFFLINE' | 'DEGRADED';

export interface DeviceSummary {
  id: string;
  name: string;
  deviceType: DeviceType;
  hostname: string;
  location: string;
  registeredAt: string;
  currentStatus: DeviceStatus | null;
  lastReportAt: string | null;
  stale: boolean;
}

export interface StatusReport {
  id: string;
  status: DeviceStatus;
  message: string | null;
  reportedAt: string;
}

export interface DeviceDetail extends DeviceSummary {
  recentReports: StatusReport[];
}

export interface RegisterDeviceRequest {
  name: string;
  deviceType: DeviceType;
  hostname: string;
  location: string;
}

export interface SubmitStatusReportRequest {
  status: DeviceStatus;
  message?: string;
}
