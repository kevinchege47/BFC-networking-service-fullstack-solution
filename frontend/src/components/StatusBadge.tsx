import type { DeviceStatus } from '../types';
import { clsx } from 'clsx';

interface Props {
  status: DeviceStatus | null;
  stale?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const cfg: Record<DeviceStatus, { bg: string; text: string; ring: string; dot: string; label: string }> = {
  ONLINE:   { bg: 'bg-status-online-light',   text: 'text-status-online',   ring: 'ring-status-online-ring',   dot: 'bg-status-online animate-dot-pulse',   label: 'Online'   },
  OFFLINE:  { bg: 'bg-status-offline-light',  text: 'text-status-offline',  ring: 'ring-status-offline-ring',  dot: 'bg-status-offline',                    label: 'Offline'  },
  DEGRADED: { bg: 'bg-status-degraded-light', text: 'text-status-degraded', ring: 'ring-status-degraded-ring', dot: 'bg-status-degraded animate-dot-pulse',  label: 'Degraded' },
};

const sizes = {
  sm: 'px-2 py-0.5 text-xs gap-1.5',
  md: 'px-2.5 py-1 text-sm gap-2',
  lg: 'px-3 py-1.5 text-base gap-2',
};

export function StatusBadge({ status, stale, size = 'md' }: Props) {
  if (!status) {
    return (
      <span className={clsx('inline-flex items-center font-medium rounded-full ring-1 ring-inset', sizes[size],
        'bg-status-stale-light text-status-stale ring-status-stale-ring')}>
        <span className="w-2 h-2 rounded-full bg-status-stale flex-shrink-0" />
        No Data
      </span>
    );
  }

  const c = cfg[status];
  return (
    <span className={clsx('inline-flex items-center font-medium rounded-full ring-1 ring-inset', sizes[size], c.bg, c.text, c.ring)}>
      <span className={clsx('rounded-full flex-shrink-0', size === 'lg' ? 'w-2.5 h-2.5' : 'w-2 h-2', c.dot)} />
      {c.label}
      {stale && <span className="text-status-stale font-normal">· Stale</span>}
    </span>
  );
}
