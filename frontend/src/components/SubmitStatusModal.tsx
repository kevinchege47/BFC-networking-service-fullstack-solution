import { useState } from 'react';
import { devicesApi, ApiError } from '../api/devices';
import type { DeviceStatus, SubmitStatusReportRequest } from '../types';
import { X, AlertCircle, CheckCircle, WifiOff, AlertTriangle } from 'lucide-react';
import { clsx } from 'clsx';

const STATUSES: { value: DeviceStatus; label: string; desc: string; icon: React.ReactNode; selected: string; idle: string }[] = [
  {
    value: 'ONLINE',
    label: 'Online',
    desc: 'Device is fully operational',
    icon: <CheckCircle size={22} />,
    selected: 'border-status-online bg-status-online-light text-status-online ring-2 ring-status-online-ring',
    idle:     'border-border bg-white text-ink-500 hover:border-border-strong hover:bg-surface',
  },
  {
    value: 'DEGRADED',
    label: 'Degraded',
    desc: 'Operational but impaired',
    icon: <AlertTriangle size={22} />,
    selected: 'border-status-degraded bg-status-degraded-light text-status-degraded ring-2 ring-status-degraded-ring',
    idle:     'border-border bg-white text-ink-500 hover:border-border-strong hover:bg-surface',
  },
  {
    value: 'OFFLINE',
    label: 'Offline',
    desc: 'Device is not reachable',
    icon: <WifiOff size={22} />,
    selected: 'border-status-offline bg-status-offline-light text-status-offline ring-2 ring-status-offline-ring',
    idle:     'border-border bg-white text-ink-500 hover:border-border-strong hover:bg-surface',
  },
];

interface Props { deviceId: string; deviceName: string; onClose: () => void; onSuccess: () => void; }

export function SubmitStatusModal({ deviceId, deviceName, onClose, onSuccess }: Props) {
  const [status, setStatus] = useState<DeviceStatus>('ONLINE');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true); setError(null);
    try {
      await devicesApi.submitStatus(deviceId, { status, message: message.trim() || undefined } as SubmitStatusReportRequest);
      onSuccess(); onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to submit status report');
    } finally { setSubmitting(false); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/40 backdrop-blur-sm animate-fade-in"
         onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-lg bg-card rounded-2xl shadow-modal animate-slide-up">

        <div className="flex items-start justify-between px-6 pt-6 pb-4 border-b border-border">
          <div>
            <h2 className="text-xl font-bold text-ink-900">Submit Status Report</h2>
            <p className="text-sm text-ink-500 mt-1 font-medium">{deviceName}</p>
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
            <label className="block text-sm font-semibold text-ink-700 mb-3">Operational Status</label>
            <div className="grid grid-cols-3 gap-3">
              {STATUSES.map(s => (
                <button key={s.value} type="button" onClick={() => setStatus(s.value)}
                  className={clsx('flex flex-col items-center gap-2 p-4 rounded-xl border-2 text-center transition-all cursor-pointer',
                    status === s.value ? s.selected : s.idle)}>
                  {s.icon}
                  <span className="text-sm font-bold">{s.label}</span>
                  <span className="text-xs leading-tight opacity-75">{s.desc}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="msg" className="block text-sm font-semibold text-ink-700 mb-1.5">
              Diagnostic Message <span className="font-normal text-ink-400">(optional)</span>
            </label>
            <input id="msg" type="text"
              className="w-full border border-border rounded-lg px-4 py-3 text-base text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all bg-white"
              value={message} onChange={e => setMessage(e.target.value)}
              placeholder="e.g. High CPU load on eth0, latency spike detected" maxLength={1000} />
          </div>

          <div className="flex gap-3 pt-1">
            <button type="button" onClick={onClose}
              className="flex-1 px-4 py-3 text-base font-semibold text-ink-600 border border-border rounded-xl hover:bg-surface hover:border-border-strong transition-colors">
              Cancel
            </button>
            <button type="submit" disabled={submitting}
              className="flex-1 px-4 py-3 text-base font-semibold bg-brand-600 text-white rounded-xl hover:bg-brand-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">
              {submitting ? 'Submitting…' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
