import React, { useState } from 'react';
import { ArrowRight, BarChart3, Cpu, FileDown, Network, Radio } from 'lucide-react';
import { ANALYTICS_PROFILES, SectionId } from '../data/platformData';

interface HeroSectionProps {
  onNavigate: (section: SectionId) => void;
  onGeneratePdf: () => void;
  isGeneratingPdf: boolean;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onNavigate,
  onGeneratePdf,
  isGeneratingPdf,
}) => {
  const [imgError, setImgError] = useState(false);
  const baseline = ANALYTICS_PROFILES[0];

  const stats = [
    {
      label: 'Peak Backbone Throughput',
      value: '31.2 Gbps',
      note: '40 GbE Core Ring · Simulated',
    },
    {
      label: 'Mean Round-Trip Latency',
      value: `${baseline.avgLatencyMs} ms`,
      note: `Jitter ${baseline.jitterMs} ms · Frankfurt Node`,
    },
    {
      label: 'Modeled Availability SLA',
      value: `${baseline.availabilityPct.toFixed(3)}%`,
      note: 'Multi-Homed BGP Failover',
    },
    {
      label: 'Packet Loss Ratio',
      value: `${baseline.packetLossPct.toFixed(3)}%`,
      note: 'Below 0.1% QoS Threshold',
    },
  ];

  const quickCards: {
    id: SectionId;
    title: string;
    meta: string;
    description: string;
    icon: React.ReactNode;
    cta: string;
  }[] = [
    {
      id: 'networking',
      title: 'Computer Networking',
      meta: '9 Core Modules · Interactive Labs',
      description:
        'Explore LAN/WAN/MAN/PAN, OSI 7-Layer encapsulation, TCP/IP, topologies with link-fault simulation, CIDR subnetting, hardware, and security.',
      icon: <Network className="h-5 w-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />,
      cta: 'Explore Networking',
    },
    {
      id: 'telecom',
      title: 'Telecommunication Systems',
      meta: 'Signal Lab · 2G–5G · Fiber & Satellites',
      description:
        'Test analog/digital modulation waves, Shannon-Hartley channel capacity, single-mode optical fiber, 5G beamforming, and LEO/MEO/GEO delays.',
      icon: <Radio className="h-5 w-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />,
      cta: 'Explore Telecom',
    },
    {
      id: 'analytics',
      title: 'Analytics Dashboard',
      meta: 'Simulated Telemetry · Exportable A4 PDF',
      description:
        'Inspect network traffic, download/upload speeds, bandwidth utilization, ping latency, packet loss, and protocol distribution across node profiles.',
      icon: <BarChart3 className="h-5 w-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />,
      cta: 'Open Dashboard',
    },
  ];

  return (
    <section id="overview" className="tech-grid-bg border-b border-slate-200 dark:border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        {/* 2-Column Split Hero (items-stretch for balanced alignment) */}
        <div className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-xs font-medium tracking-wide text-cyan-700 dark:text-cyan-400">
              Computer Networking · Telecommunication Systems · Performance Analytics
            </p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl text-balance dark:text-white">
              Engineering clarity across packets, spectrum, and telemetry.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
              Network &amp; Telecom Analytics Hub brings together foundational computer networking
              architectures, modern optical and wireless telecommunications, interactive protocol
              simulators, and modeled telemetry analytics with one-click A4 PDF engineering reports.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cyan-700 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
              >
                <span>Open Analytics Dashboard</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onGeneratePdf}
                disabled={isGeneratingPdf}
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 dark:border-slate-700 dark:bg-[#0B172A] dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <FileDown className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <span>{isGeneratingPdf ? 'Generating Report...' : 'Download A4 PDF Report'}</span>
              </button>
            </div>
          </div>

          {/* Right Hero Illustration Frame */}
          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-[#0B172A] shadow-sm dark:border-slate-800">
              {!imgError ? (
                <img
                  src="/src/assets/images/hero_network_topology_1795882016316.jpg"
                  alt="Global computer networking and telecommunications backbone schematic showing subsea optical fiber routes, core routers, and orbital satellite relays"
                  referrerPolicy="no-referrer"
                  onError={() => setImgError(true)}
                  className="h-full w-full object-cover lg:h-full"
                />
              ) : (
                <div className="flex h-full min-h-[260px] flex-col items-center justify-center bg-gradient-to-br from-[#071120] via-[#0B172A] to-[#112240] p-8 text-center">
                  <Cpu className="h-12 w-12 text-cyan-400" aria-hidden="true" />
                  <p className="mt-3 font-display text-lg font-semibold text-white">
                    Global Backbone &amp; Satellite Topology
                  </p>
                  <p className="mt-1 text-xs text-slate-300">
                    Optical Subsea Trunks · Core Routers · LEO Relay Links
                  </p>
                </div>
              )}
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#071120]/90 via-[#071120]/40 to-transparent px-4 py-3">
                <p className="text-xs font-medium text-slate-200">
                  Reference Architecture · Subsea DWDM Trunks, Core Routing Hubs &amp; Satellite Links
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Width 4-Column Simulated Network Performance Row */}
        <div className="mt-10 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0B172A]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-3 dark:border-slate-800">
            <h2 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Simulated Network Performance Snapshot
            </h2>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              Simulated Baseline Data · Modeled on 40 GbE Core Profile
            </span>
          </div>
          <div className="grid grid-cols-1 divide-y divide-slate-200 sm:grid-cols-2 sm:divide-y-0 sm:divide-x lg:grid-cols-4 dark:divide-slate-800">
            {stats.map((stat) => (
              <div key={stat.label} className="p-5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
                <p className="mt-1.5 font-mono text-2xl font-semibold tracking-tight text-slate-900 tabular-nums dark:text-white">
                  {stat.value}
                </p>
                <p className="mt-1 text-xs text-cyan-700 dark:text-cyan-400">{stat.note}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Access to Primary Platform Sections */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
          {quickCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => onNavigate(card.id)}
              className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 text-left transition-colors hover:border-cyan-500/60 dark:border-slate-800 dark:bg-[#0B172A] dark:hover:border-cyan-500/50"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-50 dark:bg-cyan-950/60">
                    {card.icon}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{card.meta}</span>
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-slate-900 dark:text-white">
                  {card.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {card.description}
                </p>
              </div>
              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 group-hover:text-cyan-600 dark:text-cyan-400 dark:group-hover:text-cyan-300">
                <span>{card.cta}</span>
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};
