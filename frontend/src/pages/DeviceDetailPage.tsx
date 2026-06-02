import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDeviceDetail } from '../hooks/useDeviceDetail';
import { StatusBadge } from '../components/StatusBadge';
import { DeviceTypeIcon } from '../components/DeviceTypeIcon';
import { SubmitStatusModal } from '../components/SubmitStatusModal';
import { formatDistanceToNow, format } from 'date-fns';
import { ArrowLeft, RefreshCw, AlertCircle, Plus, Wifi, Clock, MapPin, Server } from 'lucide-react';
import { clsx } from 'clsx';

export function DeviceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { device, loading, error, refresh } = useDeviceDetail(id!);
  const [showSubmit, setShowSubmit] = useState(false);

  if (loading) return (
    <div className="min-h-screen bg-surface flex items-center justify-center gap-3 text-ink-500">
      <RefreshCw size={20} className="animate-spin" /><span className="text-base">Loading device…</span>
    </div>
  );
  if (error) return (
    <div className="min-h-screen bg-surface flex items-center justify-center">
      <div className="flex items-center gap-3 text-status-offline bg-status-offline-light border border-status-offline-ring px-6 py-4 rounded-2xl text-base">
        <AlertCircle size={20} />{error}
      </div>
    </div>
  );
  if (!device) return null;

  const statusDotColors: Record<string, string> = {
    ONLINE:   'bg-status-online',
    OFFLINE:  'bg-status-offline',
    DEGRADED: 'bg-status-degraded',
  };

  return (
    <div className="min-h-screen bg-surface">

      {/* Top bar */}
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate('/')}
              className="flex items-center gap-2 text-sm font-semibold text-ink-500 hover:text-ink-900 transition-colors">
              <ArrowLeft size={16} /> All Devices
            </button>
            <span className="text-border-strong">/</span>
            <span className="text-base font-semibold text-ink-900 truncate max-w-xs">{device.name}</span>
          </div>
          <button onClick={() => setShowSubmit(true)}
            className="flex items-center gap-2 px-4 py-2 bg-brand-600 text-white font-semibold text-sm rounded-xl hover:bg-brand-700 transition-colors shadow-sm">
            <Plus size={16} /> Submit Status Report
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-6">

        {/* Hero card */}
        <div className="bg-card border border-border rounded-2xl shadow-card px-6 py-5">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-4">
              <DeviceTypeIcon type={device.deviceType} size="md" />
              <div>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-2xl font-bold text-ink-900">{device.name}</h1>
                  <StatusBadge status={device.currentStatus} stale={device.stale} size="lg" />
                </div>
                <p className="font-mono text-sm text-ink-400 mt-1">{device.id}</p>
              </div>
            </div>
            {device.stale && (
              <div className="flex items-center gap-2 bg-status-stale-light border border-status-stale-ring text-status-stale px-4 py-2.5 rounded-xl text-sm font-medium">
                <Clock size={16} /> No report received in the last 15 minutes
              </div>
            )}
          </div>

          {/* Quick info pills */}
          <div className="flex flex-wrap gap-3 mt-5 pt-5 border-t border-border">
            <div className="flex items-center gap-2 bg-surface rounded-xl px-4 py-2.5 text-sm">
              <Server size={15} className="text-ink-400" />
              <span className="text-ink-500">Type:</span>
              <DeviceTypeIcon type={device.deviceType} showLabel size="sm" />
            </div>
            <div className="flex items-center gap-2 bg-surface rounded-xl px-4 py-2.5 text-sm">
              <Wifi size={15} className="text-ink-400" />
              <span className="text-ink-500">Hostname:</span>
              <span className="font-mono font-medium text-ink-800">{device.hostname}</span>
            </div>
            <div className="flex items-center gap-2 bg-surface rounded-xl px-4 py-2.5 text-sm">
              <MapPin size={15} className="text-ink-400" />
              <span className="text-ink-500">Location:</span>
              <span className="font-medium text-ink-800">{device.location}</span>
            </div>
            <div className="flex items-center gap-2 bg-surface rounded-xl px-4 py-2.5 text-sm">
              <Clock size={15} className="text-ink-400" />
              <span className="text-ink-500">Registered:</span>
              <span className="font-medium text-ink-800">{format(new Date(device.registeredAt), 'dd MMM yyyy')}</span>
            </div>
          </div>
        </div>

        {/* Reports timeline */}
        <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-border">
            <div>
              <h2 className="text-lg font-bold text-ink-900">Status Report History</h2>
              <p className="text-sm text-ink-500 mt-0.5">Most recent {device.recentReports.length} reports (max 20)</p>
            </div>
            <button onClick={refresh}
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink-500 border border-border rounded-lg hover:bg-surface hover:text-ink-700 transition-colors">
              <RefreshCw size={14} /> Refresh
            </button>
          </div>

          {device.recentReports.length === 0 ? (
            <div className="py-16 text-center">
              <Clock size={36} className="mx-auto text-ink-200 mb-3" />
              <p className="text-base font-medium text-ink-500">No status reports yet</p>
              <p className="text-sm text-ink-400 mt-1">Submit the first report using the button above.</p>
            </div>
          ) : (
            <div className="divide-y divide-border">
              {device.recentReports.map((report, i) => (
                <div key={report.id}
                  className={clsx('flex gap-5 px-6 py-5 animate-fade-in', i === 0 && 'bg-brand-50/40')}
                  style={{ animationDelay: `${i * 20}ms` }}>

                  {/* Timeline indicator */}
                  <div className="flex flex-col items-center gap-1 pt-1 flex-shrink-0">
                    <div className={clsx('w-3 h-3 rounded-full flex-shrink-0 ring-2 ring-white',
                      statusDotColors[report.status] ?? 'bg-ink-300')} />
                    {i < device.recentReports.length - 1 && (
                      <div className="w-0.5 flex-1 bg-border min-h-[20px]" />
                    )}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <div className="flex items-center gap-3">
                        <StatusBadge status={report.status} size="md" />
                        {i === 0 && (
                          <span className="text-xs font-bold text-brand-600 bg-brand-50 border border-brand-100 px-2 py-0.5 rounded-full uppercase tracking-wide">
                            Latest
                          </span>
                        )}
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-ink-600">
                          {formatDistanceToNow(new Date(report.reportedAt), { addSuffix: true })}
                        </div>
                        <div className="text-xs text-ink-400 font-mono mt-0.5">
                          {format(new Date(report.reportedAt), 'dd MMM yyyy · HH:mm:ss')}
                        </div>
                      </div>
                    </div>
                    {report.message && (
                      <div className="text-sm text-ink-700 bg-surface border border-border rounded-lg px-4 py-2.5 font-mono">
                        {report.message}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {showSubmit && (
        <SubmitStatusModal deviceId={device.id} deviceName={device.name}
          onClose={() => setShowSubmit(false)} onSuccess={refresh} />
      )}
    </div>
  );
}
