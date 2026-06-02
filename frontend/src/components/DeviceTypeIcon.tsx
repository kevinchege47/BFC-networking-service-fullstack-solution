import type { DeviceType } from '../types';
import { clsx } from 'clsx';

const meta: Record<DeviceType, { label: string; icon: string; color: string; bg: string }> = {
  CPE:          { label: 'CPE',          icon: '🏠', color: 'text-sky-700',    bg: 'bg-sky-50'    },
  ROUTER:       { label: 'Router',       icon: '🔀', color: 'text-violet-700', bg: 'bg-violet-50' },
  SWITCH:       { label: 'Switch',       icon: '🔌', color: 'text-emerald-700',bg: 'bg-emerald-50'},
  ACCESS_POINT: { label: 'Access Point', icon: '📡', color: 'text-amber-700',  bg: 'bg-amber-50'  },
  FIREWALL:     { label: 'Firewall',     icon: '🛡️', color: 'text-red-700',    bg: 'bg-red-50'    },
  ONT:          { label: 'ONT',          icon: '💡', color: 'text-cyan-700',   bg: 'bg-cyan-50'   },
  OTHER:        { label: 'Other',        icon: '📦', color: 'text-slate-600',  bg: 'bg-slate-50'  },
};

interface Props {
  type: DeviceType;
  showLabel?: boolean;
  size?: 'sm' | 'md';
}

export function DeviceTypeIcon({ type, showLabel, size = 'md' }: Props) {
  const m = meta[type];
  return (
    <span className="inline-flex items-center gap-2">
      <span className={clsx('rounded-lg flex items-center justify-center flex-shrink-0', m.bg,
        size === 'sm' ? 'w-7 h-7 text-sm' : 'w-9 h-9 text-base')}>
        {m.icon}
      </span>
      {showLabel && <span className={clsx('font-medium', size === 'sm' ? 'text-sm' : 'text-base', m.color)}>{m.label}</span>}
    </span>
  );
}
