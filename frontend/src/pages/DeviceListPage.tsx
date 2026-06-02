import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDevices } from '../hooks/useDevices';
import { StatusBadge } from '../components/StatusBadge';
import { DeviceTypeIcon } from '../components/DeviceTypeIcon';
import { RegisterDeviceModal } from '../components/RegisterDeviceModal';
import { SubmitStatusModal } from '../components/SubmitStatusModal';
import { formatDistanceToNow } from 'date-fns';
import { RefreshCw, Plus, Search, AlertCircle, ChevronRight, Wifi } from 'lucide-react';
import type { DeviceSummary } from '../types';

export function DeviceListPage() {
  const { devices, loading, error, refresh } = useDevices(30_000);
  const navigate = useNavigate();
  const [showRegister, setShowRegister] = useState(false);
  const [submitFor, setSubmitFor] = useState<DeviceSummary | null>(null);
  const [search, setSearch] = useState('');

  const filtered = devices.filter(d =>
    [d.name, d.hostname, d.location].some(v => v.toLowerCase().includes(search.toLowerCase()))
  );

  const counts = {
    total:    devices.length,
    online:   devices.filter(d => d.currentStatus === 'ONLINE'   && !d.stale).length,
    degraded: devices.filter(d => d.currentStatus === 'DEGRADED').length,
    offline:  devices.filter(d => d.currentStatus === 'OFFLINE' ).length,
    stale:    devices.filter(d => d.stale).length,
  };

  return (
    <div className="min-h-screen bg-surface">

      {/* Top bar */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-600 rounded-xl flex items-center justify-center">
              <Wifi size={18} className="text-white" />
            </div>
            <div>
              <span className="text-lg font-bold text-ink-900 leading-none">NetMonitor</span>
              <p className="text-xs text-ink-400 leading-none mt-0.5">Network Device Monitoring</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-ink-400 hidden sm:block">Auto-refresh: 30s</span>
            <button onClick={refresh}
              className="p-2 rounded-lg text-ink-500 hover:bg-surface hover:text-ink-700 border border-border transition-colors"
              title="Refresh now">
              <RefreshCw size={16} />
            </button>
            <button onClick={() => setShowRegister(true)}
              className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white font-semibold text-sm rounded-xl hover:bg-brand-700 transition-colors shadow-sm">
              <Plus size={16} /> Register Device
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {[
            { label: 'Total Devices',  value: counts.total,    color: 'text-ink-900',           dot: '' },
            { label: 'Online',         value: counts.online,   color: 'text-status-online',     dot: 'bg-status-online' },
            { label: 'Degraded',       value: counts.degraded, color: 'text-status-degraded',   dot: 'bg-status-degraded' },
            { label: 'Offline',        value: counts.offline,  color: 'text-status-offline',    dot: 'bg-status-offline' },
            { label: 'Stale',          value: counts.stale,    color: 'text-status-stale',      dot: 'bg-status-stale' },
          ].map(s => (
            <div key={s.label} className="bg-card border border-border rounded-2xl px-5 py-4 shadow-card">
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="flex items-center gap-2 mt-1">
                {s.dot && <span className={`w-2 h-2 rounded-full flex-shrink-0 ${s.dot}`} />}
                <span className="text-sm text-ink-500">{s.label}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Toolbar */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input type="search" placeholder="Search by name, hostname or location…"
              value={search} onChange={e => setSearch(e.target.value)}
              className="w-full bg-card border border-border rounded-xl pl-10 pr-4 py-2.5 text-base text-ink-900 placeholder:text-ink-300 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all" />
          </div>
          {search && (
            <span className="text-sm text-ink-500">{filtered.length} result{filtered.length !== 1 ? 's' : ''}</span>
          )}
        </div>

        {/* Loading / error */}
        {loading && (
          <div className="flex items-center justify-center gap-3 py-20 text-ink-500">
            <RefreshCw size={18} className="animate-spin" />
            <span className="text-base">Loading devices…</span>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-3 bg-status-offline-light border border-status-offline-ring text-status-offline px-5 py-4 rounded-2xl">
            <AlertCircle size={20} className="flex-shrink-0" />
            <span className="text-base font-medium">{error}</span>
          </div>
        )}

        {/* Device cards */}
        {!loading && !error && (
          filtered.length === 0 ? (
            <div className="text-center py-20 text-ink-400">
              <Wifi size={40} className="mx-auto mb-4 opacity-30" />
              <p className="text-lg font-medium text-ink-600">
                {search ? 'No devices match your search.' : 'No devices registered yet.'}
              </p>
              {!search && (
                <p className="text-base text-ink-400 mt-2">Click <strong>Register Device</strong> to add your first network asset.</p>
              )}
            </div>
          ) : (
            <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
              {/* Table header */}
              <div className="grid grid-cols-[2fr_1fr_1.5fr_1.5fr_1.2fr_1.2fr_auto] gap-4 px-6 py-3 bg-surface border-b border-border text-xs font-semibold text-ink-500 uppercase tracking-wide">
                <span>Device</span>
                <span>Type</span>
                <span>Hostname</span>
                <span>Location</span>
                <span>Status</span>
                <span>Last Report</span>
                <span />
              </div>

              {/* Rows */}
              {filtered.map((device, i) => (
                <div key={device.id}
                  onClick={() => navigate(`/devices/${device.id}`)}
                  className="grid grid-cols-[2fr_1fr_1.5fr_1.5fr_1.2fr_1.2fr_auto] gap-4 items-center px-6 py-4 border-b border-border last:border-0 cursor-pointer hover:bg-surface transition-colors group animate-fade-in"
                  style={{ animationDelay: `${i * 25}ms` }}>

                  {/* Name */}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-semibold text-ink-900 truncate">{device.name}</span>
                      {device.stale && (
                        <span className="flex-shrink-0 text-xs font-semibold bg-status-stale-light text-status-stale px-2 py-0.5 rounded-full">
                          Stale
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Type */}
                  <div><DeviceTypeIcon type={device.deviceType} showLabel size="sm" /></div>

                  {/* Hostname */}
                  <div className="font-mono text-sm text-ink-600 truncate">{device.hostname}</div>

                  {/* Location */}
                  <div className="text-sm text-ink-600 truncate">{device.location}</div>

                  {/* Status */}
                  <div><StatusBadge status={device.currentStatus} stale={device.stale} /></div>

                  {/* Last report */}
                  <div className="text-sm text-ink-500">
                    {device.lastReportAt
                      ? formatDistanceToNow(new Date(device.lastReportAt), { addSuffix: true })
                      : <span className="text-ink-300 italic">Never</span>}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                    <button onClick={() => setSubmitFor(device)}
                      className="text-sm font-semibold px-3 py-1.5 border border-border rounded-lg text-ink-600 hover:border-brand-500 hover:text-brand-600 hover:bg-brand-50 transition-colors whitespace-nowrap">
                      + Report
                    </button>
                    <ChevronRight size={16} className="text-ink-300 group-hover:text-ink-500 transition-colors" />
                  </div>
                </div>
              ))}
            </div>
          )
        )}
      </main>

      {showRegister && <RegisterDeviceModal onClose={() => setShowRegister(false)} onSuccess={refresh} />}
      {submitFor && (
        <SubmitStatusModal deviceId={submitFor.id} deviceName={submitFor.name}
          onClose={() => setSubmitFor(null)} onSuccess={refresh} />
      )}
    </div>
  );
}
