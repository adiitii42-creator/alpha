import React, { useMemo, useState } from 'react';
import 'chart.js/auto';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import { Activity, ArrowDownUp, CheckCircle2, FileDown, Gauge, Play, ShieldCheck } from 'lucide-react';
import { ANALYTICS_PROFILES, AnalyticsProfile } from '../data/platformData';

interface AnalyticsSectionProps {
  selectedProfileId: AnalyticsProfile['id'];
  onProfileChange: (id: AnalyticsProfile['id']) => void;
  timeframe: '24h' | '7d' | '30d';
  onTimeframeChange: (tf: '24h' | '7d' | '30d') => void;
  isDark: boolean;
  onGeneratePdf: () => void;
  isGeneratingPdf: boolean;
}

export const AnalyticsSection: React.FC<AnalyticsSectionProps> = ({
  selectedProfileId,
  onProfileChange,
  timeframe,
  onTimeframeChange,
  isDark,
  onGeneratePdf,
  isGeneratingPdf,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'Nominal' | 'Elevated Load'>('all');
  const [speedTestState, setSpeedTestState] = useState<'idle' | 'running' | 'done'>('idle');
  const [simulatedTestResult, setSimulatedTestResult] = useState<{
    downloadMbps: number;
    uploadMbps: number;
    pingMs: number;
  } | null>(null);

  const profile =
    ANALYTICS_PROFILES.find((p) => p.id === selectedProfileId) || ANALYTICS_PROFILES[0];
  const series = profile.timeframes[timeframe];

  const handleRunSimulatedSpeedTest = () => {
    setSpeedTestState('running');
    setTimeout(() => {
      const jitterDelta = (Math.random() - 0.5) * 240;
      setSimulatedTestResult({
        downloadMbps: Math.round(profile.avgDownloadMbps + jitterDelta),
        uploadMbps: Math.round(profile.avgUploadMbps + jitterDelta * 0.7),
        pingMs: Number((profile.avgLatencyMs + (Math.random() - 0.5) * 1.4).toFixed(1)),
      });
      setSpeedTestState('done');
    }, 900);
  };

  const filteredInterfaces = useMemo(() => {
    if (statusFilter === 'all') return profile.interfaces;
    return profile.interfaces.filter((iface) => iface.status === statusFilter);
  }, [profile.interfaces, statusFilter]);

  const gridColor = isDark ? 'rgba(148, 163, 184, 0.12)' : 'rgba(15, 23, 42, 0.08)';
  const tickColor = isDark ? '#94a3b8' : '#475569';
  const legendColor = isDark ? '#cbd5e1' : '#334155';

  // 1. Traffic Line Chart Data
  const trafficChartData = {
    labels: series.labels,
    datasets: [
      {
        label: 'Inbound Traffic (Gbps)',
        data: series.inboundGbps,
        borderColor: '#06b6d4',
        backgroundColor: isDark ? 'rgba(6, 182, 212, 0.16)' : 'rgba(8, 145, 178, 0.12)',
        fill: true,
        tension: 0.34,
        borderWidth: 2.5,
        pointRadius: 3.5,
      },
      {
        label: 'Outbound Traffic (Gbps)',
        data: series.outboundGbps,
        borderColor: isDark ? '#e2e8f0' : '#0f172a',
        backgroundColor: 'transparent',
        borderDash: [5, 4],
        tension: 0.34,
        borderWidth: 2,
        pointRadius: 3,
      },
    ],
  };

  // 2. Download vs Upload Bar Chart Data
  const speedChartData = {
    labels: profile.regionalSpeeds.map((r) => r.region),
    datasets: [
      {
        label: 'Download (Mbps)',
        data: profile.regionalSpeeds.map((r) => r.downloadMbps),
        backgroundColor: '#06b6d4',
        borderRadius: 4,
      },
      {
        label: 'Upload (Mbps)',
        data: profile.regionalSpeeds.map((r) => r.uploadMbps),
        backgroundColor: isDark ? '#38bdf8' : '#1e293b',
        borderRadius: 4,
      },
    ],
  };

  // 3. Protocol Usage Doughnut Chart Data
  const protocolChartData = {
    labels: profile.protocolShare.map((p) => p.protocol),
    datasets: [
      {
        data: profile.protocolShare.map((p) => p.sharePct),
        backgroundColor: ['#06b6d4', '#0284c7', '#0f766e', '#64748b', '#94a3b8'],
        borderColor: isDark ? '#0B172A' : '#ffffff',
        borderWidth: 2,
      },
    ],
  };

  // 4. Latency & Packet Loss Dual-Axis Chart Data
  const latencyLossChartData = {
    labels: series.labels,
    datasets: [
      {
        label: 'Ping RTT (ms)',
        data: series.latencyMs,
        borderColor: '#0ea5e9',
        backgroundColor: 'rgba(14, 165, 233, 0.14)',
        fill: true,
        tension: 0.3,
        borderWidth: 2.5,
        yAxisID: 'y',
      },
      {
        label: 'Packet Loss (%)',
        data: series.packetLossPct,
        borderColor: '#f59e0b',
        backgroundColor: 'rgba(245, 158, 11, 0.12)',
        fill: false,
        tension: 0.3,
        borderWidth: 2,
        yAxisID: 'y1',
      },
    ],
  };

  return (
    <section id="analytics" className="border-b border-slate-200 py-14 dark:border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header + Controls */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-700 dark:text-cyan-400">
              Section 03 · Simulated Network Telemetry &amp; Performance Analytics
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance dark:text-white">
              Traffic, Throughput, Latency &amp; Availability Dashboard
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Interactive charts below visualize a <strong className="text-slate-900 dark:text-white">simulated engineering dataset</strong> modeled across backbone, edge POP, and enterprise campus profiles—not live network probes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Node Profile Select */}
            <div>
              <label htmlFor="node-profile-select" className="sr-only">
                Select Simulated Node Profile
              </label>
              <select
                id="node-profile-select"
                value={selectedProfileId}
                onChange={(e) => {
                  onProfileChange(e.target.value as AnalyticsProfile['id']);
                  setSpeedTestState('idle');
                  setSimulatedTestResult(null);
                }}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-[#0B172A] dark:text-slate-100"
              >
                {ANALYTICS_PROFILES.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Timeframe Segmented Switch */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#0B172A]">
              {(['24h', '7d', '30d'] as const).map((tf) => (
                <button
                  key={tf}
                  type="button"
                  onClick={() => onTimeframeChange(tf)}
                  className={`rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    timeframe === tf
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {tf.toUpperCase()}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onGeneratePdf}
              disabled={isGeneratingPdf}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cyan-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-700 disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isGeneratingPdf ? 'Exporting...' : 'Export Snapshot PDF'}</span>
            </button>
          </div>
        </div>

        {/* Simulated Dataset Notice & Interactive Speed Benchmark Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-100/70 px-5 py-3.5 dark:border-slate-800 dark:bg-[#0B172A]">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            <span className="font-semibold text-cyan-700 dark:text-cyan-400">
              Simulated Dataset Active
            </span>
            <span aria-hidden="true">·</span>
            <span>{profile.location}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {profile.linkCapacityGbps} GbE Provisioned · {profile.totalTransferredTB} TB Transferred
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {speedTestState === 'done' && simulatedTestResult && (
              <span className="font-mono text-xs text-emerald-700 tabular-nums dark:text-emerald-400">
                Simulated Benchmark: {simulatedTestResult.downloadMbps.toLocaleString()} Mbps Down /{' '}
                {simulatedTestResult.uploadMbps.toLocaleString()} Mbps Up · {simulatedTestResult.pingMs} ms
              </span>
            )}
            <button
              type="button"
              onClick={handleRunSimulatedSpeedTest}
              disabled={speedTestState === 'running'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#071120] dark:text-slate-100 dark:hover:bg-slate-800"
            >
              <Play className="h-3 w-3 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
              <span>{speedTestState === 'running' ? 'Running Simulation...' : 'Run Simulated Speed Test'}</span>
            </button>
          </div>
        </div>

        {/* 4 KPI Summary Cards */}
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B172A]">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Download / Upload Speed</span>
              <ArrowDownUp className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
              {profile.avgDownloadMbps.toLocaleString()} / {profile.avgUploadMbps.toLocaleString()}{' '}
              <span className="text-xs font-normal text-slate-500">Mbps</span>
            </p>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Symmetrical Fiber Baseline
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B172A]">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Bandwidth Utilization</span>
              <Gauge className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
              {profile.utilizationPct}%{' '}
              <span className="text-xs font-normal text-slate-500">of {profile.linkCapacityGbps} Gbps</span>
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-cyan-600 dark:bg-cyan-400"
                style={{ width: `${profile.utilizationPct}%` }}
              />
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B172A]">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Latency &amp; Ping Jitter</span>
              <Activity className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
              {profile.avgLatencyMs} ms{' '}
              <span className="text-xs font-normal text-slate-500">± {profile.jitterMs} ms</span>
            </p>
            <p className="mt-1 text-xs text-emerald-700 dark:text-emerald-400">
              Nominal Real-Time Threshold
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B172A]">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>Availability &amp; Packet Loss</span>
              <ShieldCheck className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-xl font-bold text-slate-900 tabular-nums dark:text-white">
              {profile.availabilityPct.toFixed(3)}%
            </p>
            <p className="mt-1 font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              Mean Packet Loss: {profile.packetLossPct.toFixed(3)}%
            </p>
          </div>
        </div>

        {/* Charts Grid: 4 Interactive Chart.js Visualizations */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Chart 1: Network Traffic Monitoring (Line) */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B172A]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Network Traffic Monitoring (Gbps)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Simulated inbound vs. outbound aggregate throughput over {timeframe}
                </p>
              </div>
              <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400">Line Series</span>
            </div>
            <div className="mt-4 h-64">
              <Line
                data={trafficChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: { mode: 'index', intersect: false },
                  plugins: {
                    legend: { position: 'bottom', labels: { color: legendColor, boxWidth: 12 } },
                  },
                  scales: {
                    x: { ticks: { color: tickColor }, grid: { color: gridColor } },
                    y: { beginAtZero: true, ticks: { color: tickColor }, grid: { color: gridColor } },
                  },
                }}
              />
            </div>
          </div>

          {/* Chart 2: Data Usage Analytics (Doughnut / Pie) */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0B172A]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Data Usage by Protocol Class
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Simulated share of {profile.totalTransferredTB} TB volume
                </p>
              </div>
              <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400">Doughnut Chart</span>
            </div>
            <div className="mt-4 h-64">
              <Doughnut
                data={protocolChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '58%',
                  plugins: {
                    legend: {
                      position: 'bottom',
                      labels: { color: legendColor, boxWidth: 10, font: { size: 11 } },
                    },
                  },
                }}
              />
            </div>
          </div>

          {/* Chart 3: Download & Upload Speed by Peer Region (Bar) */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Download &amp; Upload Speed by Regional Peer
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Simulated Mbps throughput across peering exchanges
                </p>
              </div>
              <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400">Bar Chart</span>
            </div>
            <div className="mt-4 h-64">
              <Bar
                data={speedChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { position: 'bottom', labels: { color: legendColor, boxWidth: 12 } },
                  },
                  scales: {
                    x: { ticks: { color: tickColor }, grid: { display: false } },
                    y: { beginAtZero: true, ticks: { color: tickColor }, grid: { color: gridColor } },
                  },
                }}
              />
            </div>
          </div>

          {/* Chart 4: Latency & Packet Loss Monitoring */}
          <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Latency (RTT) &amp; Packet Loss Monitoring
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Dual-axis ping latency (ms) and packet loss (%) over {timeframe}
                </p>
              </div>
              <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400">Dual-Axis Line</span>
            </div>
            <div className="mt-4 h-64">
              <Line
                data={latencyLossChartData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  interaction: { mode: 'index', intersect: false },
                  plugins: {
                    legend: { position: 'bottom', labels: { color: legendColor, boxWidth: 12 } },
                  },
                  scales: {
                    x: { ticks: { color: tickColor }, grid: { color: gridColor } },
                    y: {
                      type: 'linear',
                      position: 'left',
                      ticks: { color: '#0ea5e9' },
                      grid: { color: gridColor },
                    },
                    y1: {
                      type: 'linear',
                      position: 'right',
                      ticks: { color: '#f59e0b' },
                      grid: { drawOnChartArea: false },
                    },
                  },
                }}
              />
            </div>
          </div>
        </div>

        {/* Interface Utilization & Availability Table */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B172A]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Interface Bandwidth Utilization &amp; Link Health
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Simulated physical and virtual trunks for {profile.label}
              </p>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#071120]">
              {(['all', 'Nominal', 'Elevated Load'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    statusFilter === st
                      ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-500 dark:text-slate-950 dark:font-semibold'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {st === 'all' ? 'All Links' : st}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2.5 pr-4 font-semibold">Interface</th>
                  <th className="py-2.5 pr-4 font-semibold">Role</th>
                  <th className="py-2.5 pr-4 font-semibold">Capacity</th>
                  <th className="py-2.5 pr-4 text-right font-semibold">Utilization</th>
                  <th className="py-2.5 pr-4 text-right font-semibold">Avg RTT</th>
                  <th className="py-2.5 pr-4 text-right font-semibold">Packet Loss</th>
                  <th className="py-2.5 font-semibold">State</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                {filteredInterfaces.length > 0 ? (
                  filteredInterfaces.map((row) => (
                    <tr key={row.iface} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                      <td className="py-3 pr-4 font-mono font-semibold text-slate-900 dark:text-white">
                        {row.iface}
                      </td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-300">{row.role}</td>
                      <td className="py-3 pr-4 font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {row.capacity}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold text-cyan-700 tabular-nums dark:text-cyan-400">
                        {row.utilizationPct.toFixed(1)}%
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {row.rttMs.toFixed(1)} ms
                      </td>
                      <td className="py-3 pr-4 text-right font-mono text-slate-700 tabular-nums dark:text-slate-300">
                        {row.lossPct.toFixed(3)}%
                      </td>
                      <td className="py-3 font-medium">
                        {row.status === 'Nominal' ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-400">
                            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Nominal</span>
                          </span>
                        ) : (
                          <span className="text-amber-700 dark:text-amber-400">{row.status}</span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="py-6 text-center text-slate-500 dark:text-slate-400">
                      No interfaces match the selected filter on this profile.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
};
