import { useState } from 'react';
import { devicesApi, ApiError } from '../api/devices';
import type { DeviceType, RegisterDeviceRequest } from '../types';
import { X, AlertCircle } from 'lucide-react';

const DEVICE_TYPES: { value: DeviceType; label: string; icon: string }[] = [
  { value: 'CPE',          label: 'CPE',          icon: '🏠' },
  { value: 'ROUTER',       label: 'Router',       icon: '🔀' },
  { value: 'SWITCH',       label: 'Switch',       icon: '🔌' },
  { value: 'ACCESS_POINT', label: 'Access Point', icon: '📡' },
  { value: 'FIREWALL',     label: 'Firewall',     icon: '🛡️' },
  { value: 'ONT',          label: 'ONT',          icon: '💡' },
  { value: 'OTHER',        label: 'Other',        icon: '📦' },
];

interface Props { onClose: () => void; onSuccess: () => void; }

const fieldCls = 'w-full border border-border rounded-lg px-4 py-3 text-base text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all bg-white';
const labelCls = 'block text-sm font-semibold text-ink-700 mb-1.5';

export function RegisterDeviceModal({ onClose, onSuccess }: Props) {
  const [form, setForm] = useState<RegisterDeviceRequest>({ name: '', deviceType: 'ROUTER', hostname: '', location: '' });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setError(null);
    try { await devicesApi.register(form); onSuccess(); onClose(); }
    catch (err) { setError(err instanceof ApiError ? err.message : 'Failed to register device'); }
    finally { setSubmitting(false); }
  };

  const update = (field: keyof RegisterDeviceRequest) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
      setForm(prev => ({ ...prev, [field]: e.target.value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/40 backdrop-blur-sm animate-fade-in"
         onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-lg bg-card rounded-2xl shadow-modal animate-slide-up">

        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-border">
          <div>
            <h2 className="text-xl font-bold text-ink-900">Register New Device</h2>
            <p className="text-sm text-ink-500 mt-1">Add a network asset to the monitoring system</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg text-ink-400 hover:text-ink-700 hover:bg-surface transition-colors -mt-1 -mr-1">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-5 space-y-5">
          {error && (
            <div className="flex items-start gap-3 bg-status-offline-light border border-status-offline-ring text-status-offline px-4 py-3 rounded-lg text-sm">
              <AlertCircle size={18} className="flex-shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className={labelCls}>Device Name</label>
            <input id="name" type="text" className={fieldCls} value={form.name} onChange={update('name')}
              placeholder="e.g. Edge Router — Site A" required />
          </div>

          <div>
            <label htmlFor="deviceType" className={labelCls}>Device Type</label>
            <select id="deviceType" className={fieldCls} value={form.deviceType} onChange={update('deviceType')}>
              {DEVICE_TYPES.map(t => <option key={t.value} value={t.value}>{t.icon} {t.label}</option>)}
            </select>
          </div>

          <div>
            <label htmlFor="hostname" className={labelCls}>Hostname / IP Address</label>
            <input id="hostname" type="text" className={`${fieldCls} font-mono`} value={form.hostname}
              onChange={update('hostname')} placeholder="e.g. 192.168.1.1 or router.site.local" required />
          </div>

          <div>
            <label htmlFor="location" className={labelCls}>Physical Location / Site</label>
            <input id="location" type="text" className={fieldCls} value={form.location} onChange={update('location')}
              placeholder="e.g. Data Centre 1 — Rack 4B" required />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-3 text-base font-semibold text-ink-600 border border-border rounded-xl hover:bg-surface hover:border-border-strong transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting}
              className="flex-1 px-4 py-3 text-base font-semibold bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">
              {submitting ? 'Registering…' : 'Register Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
