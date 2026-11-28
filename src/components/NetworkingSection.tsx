import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Cpu, Layers, Lock, Network, Server, Shield, Wifi } from 'lucide-react';
import {
  HARDWARE_ITEMS,
  NETWORK_SCOPES,
  OSI_LAYERS,
  TOPOLOGIES,
  TopologyInfo,
} from '../data/platformData';

export type NetworkingTab = 'fundamentals' | 'topologies' | 'osi' | 'addressing' | 'hardware';

interface NetworkingSectionProps {
  activeTab: NetworkingTab;
  onTabChange: (tab: NetworkingTab) => void;
}

function ipToUint32(ip: string): number | null {
  const parts = ip.trim().split('.');
  if (parts.length !== 4) return null;
  let num = 0;
  for (const part of parts) {
    if (!/^\d+$/.test(part)) return null;
    const octet = Number(part);
    if (octet < 0 || octet > 255) return null;
    num = (num << 8) | octet;
  }
  return num >>> 0;
}

function uint32ToIp(n: number): string {
  return [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
}

const TOPOLOGY_NODES: Record<TopologyInfo['id'], { x: number; y: number; label: string }[]> = {
  star: [
    { x: 180, y: 120, label: 'Switch' },
    { x: 180, y: 32, label: 'N1' },
    { x: 270, y: 72, label: 'N2' },
    { x: 262, y: 172, label: 'N3' },
    { x: 98, y: 172, label: 'N4' },
    { x: 90, y: 72, label: 'N5' },
  ],
  mesh: [
    { x: 180, y: 30, label: 'R1' },
    { x: 278, y: 92, label: 'R2' },
    { x: 242, y: 196, label: 'R3' },
    { x: 118, y: 196, label: 'R4' },
    { x: 82, y: 92, label: 'R5' },
  ],
  ring: [
    { x: 180, y: 30, label: 'N1' },
    { x: 276, y: 90, label: 'N2' },
    { x: 240, y: 194, label: 'N3' },
    { x: 120, y: 194, label: 'N4' },
    { x: 84, y: 90, label: 'N5' },
  ],
  bus: [
    { x: 64, y: 58, label: 'N1' },
    { x: 142, y: 182, label: 'N2' },
    { x: 218, y: 58, label: 'N3' },
    { x: 296, y: 182, label: 'N4' },
  ],
  tree: [
    { x: 180, y: 34, label: 'Core' },
    { x: 108, y: 110, label: 'Dist A' },
    { x: 252, y: 110, label: 'Dist B' },
    { x: 66, y: 192, label: 'A1' },
    { x: 144, y: 192, label: 'A2' },
    { x: 216, y: 192, label: 'B1' },
    { x: 294, y: 192, label: 'B2' },
  ],
};

const TOPOLOGY_EDGES: Record<TopologyInfo['id'], [number, number][]> = {
  star: [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [0, 5],
  ],
  mesh: [
    [0, 1],
    [0, 2],
    [0, 3],
    [0, 4],
    [1, 2],
    [1, 3],
    [1, 4],
    [2, 3],
    [2, 4],
    [3, 4],
  ],
  ring: [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 4],
    [4, 0],
  ],
  bus: [],
  tree: [
    [0, 1],
    [0, 2],
    [1, 3],
    [1, 4],
    [2, 5],
    [2, 6],
  ],
};

export const NetworkingSection: React.FC<NetworkingSectionProps> = ({ activeTab, onTabChange }) => {
  const [selectedScope, setSelectedScope] = useState(NETWORK_SCOPES[1].acronym);
  const [selectedTopologyId, setSelectedTopologyId] = useState<TopologyInfo['id']>('mesh');
  const [simulateLinkCut, setSimulateLinkCut] = useState(false);
  const [selectedLayerNum, setSelectedLayerNum] = useState<number>(4);
  const [ipv4Input, setIpv4Input] = useState('192.168.24.67');
  const [cidrPrefix, setCidrPrefix] = useState(24);
  const [hwImgError, setHwImgError] = useState(false);

  const tabs: { id: NetworkingTab; label: string }[] = [
    { id: 'fundamentals', label: 'Fundamentals & Scopes' },
    { id: 'topologies', label: 'Topologies Lab' },
    { id: 'osi', label: 'OSI & TCP/IP Stack' },
    { id: 'addressing', label: 'IPv4 / IPv6 & Subnetting' },
    { id: 'hardware', label: 'Hardware, Security & Media' },
  ];

  const activeTopology = TOPOLOGIES.find((t) => t.id === selectedTopologyId) || TOPOLOGIES[0];
  const activeLayer = OSI_LAYERS.find((l) => l.number === selectedLayerNum) || OSI_LAYERS[0];

  const subnetResult = useMemo(() => {
    const ipInt = ipToUint32(ipv4Input);
    if (ipInt === null) return null;
    const mask = cidrPrefix === 0 ? 0 : (0xffffffff << (32 - cidrPrefix)) >>> 0;
    const wildcard = (~mask) >>> 0;
    const network = (ipInt & mask) >>> 0;
    const broadcast = (network | wildcard) >>> 0;
    const totalAddresses = Math.pow(2, 32 - cidrPrefix);
    const usableHosts = cidrPrefix >= 31 ? (cidrPrefix === 32 ? 1 : 2) : totalAddresses - 2;
    const firstHost = cidrPrefix >= 31 ? network : (network + 1) >>> 0;
    const lastHost = cidrPrefix >= 31 ? broadcast : (broadcast - 1) >>> 0;
    return {
      ip: uint32ToIp(ipInt),
      mask: uint32ToIp(mask),
      wildcard: uint32ToIp(wildcard),
      network: uint32ToIp(network),
      broadcast: uint32ToIp(broadcast),
      firstHost: uint32ToIp(firstHost),
      lastHost: uint32ToIp(lastHost),
      totalAddresses,
      usableHosts,
    };
  }, [ipv4Input, cidrPrefix]);

  return (
    <section id="networking" className="border-b border-slate-200 py-14 dark:border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-700 dark:text-cyan-400">
              Section 01 · Computer Networking Architecture
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance dark:text-white">
              From Physical Bits to Global Autonomous Routing
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Explore network classifications, interactive topology resilience, the 7-layer OSI and
              4-layer TCP/IP encapsulation models, live CIDR subnetting, and enterprise security.
            </p>
          </div>

          {/* Segmented Module Tabs */}
          <div className="flex flex-wrap items-center gap-1 rounded-lg border border-slate-200 bg-slate-100 p-1 dark:border-slate-800 dark:bg-[#0B172A]">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-white text-slate-900 shadow-sm dark:bg-cyan-500 dark:text-slate-950 dark:font-semibold'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: FUNDAMENTALS & SCOPES */}
        {activeTab === 'fundamentals' && (
          <div className="mt-8 space-y-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0B172A]">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Introduction to Computer Networks
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  A computer network connects two or more autonomous computing devices over copper,
                  optical fiber, or radio links to exchange structured data packets and share
                  distributed resources.
                </p>
                <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                  <div>
                    <h4 className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      Packet Switching vs. Circuit Switching
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Modern IP networks segment streams into independent packets routed dynamically
                      per hop, achieving high statistical multiplexing efficiency compared to dedicated
                      end-to-end physical circuits.
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      Throughput vs. Goodput
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Link bandwidth measures raw signaling capacity, throughput reflects delivered
                      frames including headers, and goodput measures pure application-layer payload
                      bytes per second.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B172A]">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Network Scopes: PAN, LAN, MAN &amp; WAN
                  </h3>
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1 dark:bg-[#071120]">
                    {NETWORK_SCOPES.map((s) => (
                      <button
                        key={s.acronym}
                        type="button"
                        onClick={() => setSelectedScope(s.acronym)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                          selectedScope === s.acronym
                            ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                            : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                        }`}
                      >
                        {s.acronym}
                      </button>
                    ))}
                  </div>
                </div>

                {(() => {
                  const scope = NETWORK_SCOPES.find((s) => s.acronym === selectedScope) || NETWORK_SCOPES[0];
                  return (
                    <div className="mt-5 grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-[#071120]">
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Classification</p>
                        <p className="mt-0.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                          {scope.fullName}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Geographic Span</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold text-cyan-700 tabular-nums dark:text-cyan-400">
                          {scope.typicalRange}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">Typical Latency</p>
                        <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                          {scope.latencyRange}
                        </p>
                      </div>
                      <div className="sm:col-span-3 border-t border-slate-200 pt-3 dark:border-slate-800">
                        <p className="text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-slate-900 dark:text-white">Technologies:</span>{' '}
                          {scope.technologies}
                        </p>
                        <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-semibold text-slate-900 dark:text-white">Practical Example:</span>{' '}
                          {scope.useCase}
                        </p>
                      </div>
                    </div>
                  );
                })()}

                <div className="mt-5 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">Scope</th>
                        <th className="py-2 pr-3 font-semibold">Reach</th>
                        <th className="py-2 pr-3 font-semibold">Ownership</th>
                        <th className="py-2 font-semibold">Latency</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      {NETWORK_SCOPES.map((s) => (
                        <tr
                          key={s.acronym}
                          onClick={() => setSelectedScope(s.acronym)}
                          className={`cursor-pointer transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/40 ${
                            selectedScope === s.acronym ? 'bg-cyan-50/60 dark:bg-cyan-950/30' : ''
                          }`}
                        >
                          <td className="py-2.5 pr-3 font-mono font-semibold text-cyan-700 dark:text-cyan-400">
                            {s.acronym}
                          </td>
                          <td className="py-2.5 pr-3 font-mono text-slate-700 tabular-nums dark:text-slate-200">
                            {s.typicalRange}
                          </td>
                          <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">{s.ownership}</td>
                          <td className="py-2.5 font-mono text-slate-700 tabular-nums dark:text-slate-200">
                            {s.latencyRange}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: TOPOLOGIES LAB */}
        {activeTab === 'topologies' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive Topology Diagram Canvas */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Interactive Network Topology Simulator
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Select a topology and trigger a link failure to observe path resilience.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSimulateLinkCut((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    simulateLinkCut
                      ? 'bg-amber-600 text-white hover:bg-amber-700'
                      : 'border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-[#071120] dark:text-slate-200 dark:hover:bg-slate-800'
                  }`}
                >
                  <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{simulateLinkCut ? 'Restore Cut Link' : 'Simulate Link Cut'}</span>
                </button>
              </div>

              <div className="mt-4 flex flex-wrap gap-1.5">
                {TOPOLOGIES.map((topo) => (
                  <button
                    key={topo.id}
                    type="button"
                    onClick={() => setSelectedTopologyId(topo.id)}
                    className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      selectedTopologyId === topo.id
                        ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950 dark:font-semibold'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#071120] dark:text-slate-300 dark:hover:bg-slate-800'
                    }`}
                  >
                    {topo.name.replace(' Topology', '')}
                  </button>
                ))}
              </div>

              {/* SVG Canvas */}
              <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#071120]">
                <svg viewBox="0 0 360 225" className="mx-auto h-64 w-full max-w-lg" role="img" aria-label={`${activeTopology.name} interactive diagram`}>
                  {/* Bus shared trunk */}
                  {selectedTopologyId === 'bus' && (
                    <g>
                      <line
                        x1="36"
                        y1="120"
                        x2={simulateLinkCut ? 172 : 324}
                        y2="120"
                        stroke="#0891b2"
                        strokeWidth="3.5"
                      />
                      {simulateLinkCut && (
                        <>
                          <line x1="188" y1="120" x2="324" y2="120" stroke="#dc2626" strokeWidth="3.5" strokeDasharray="5 4" />
                          <text x="180" y="108" textAnchor="middle" fill="#dc2626" fontSize="10" fontWeight="700">
                            TRUNK BREAK
                          </text>
                        </>
                      )}
                      <rect x="28" y="114" width="8" height="12" fill="#64748b" />
                      <rect x="324" y="114" width="8" height="12" fill="#64748b" />
                      {TOPOLOGY_NODES.bus.map((n, idx) => (
                        <line
                          key={n.label}
                          x1={n.x}
                          y1={n.y}
                          x2={n.x}
                          y2={120}
                          stroke={simulateLinkCut && idx >= 2 ? '#dc2626' : '#06b6d4'}
                          strokeWidth="2"
                        />
                      ))}
                    </g>
                  )}

                  {/* Standard Edges */}
                  {TOPOLOGY_EDGES[selectedTopologyId].map(([a, b], idx) => {
                    const nodes = TOPOLOGY_NODES[selectedTopologyId];
                    const n1 = nodes[a];
                    const n2 = nodes[b];
                    const isCutEdge = simulateLinkCut && idx === 0;
                    return (
                      <g key={`${a}-${b}`}>
                        <line
                          x1={n1.x}
                          y1={n1.y}
                          x2={n2.x}
                          y2={n2.y}
                          stroke={isCutEdge ? '#dc2626' : '#0891b2'}
                          strokeWidth={isCutEdge ? 2.5 : 2}
                          strokeDasharray={isCutEdge ? '5 4' : undefined}
                          opacity={isCutEdge ? 0.9 : 0.75}
                        />
                        {isCutEdge && (
                          <text
                            x={(n1.x + n2.x) / 2}
                            y={(n1.y + n2.y) / 2 - 5}
                            textAnchor="middle"
                            fill="#dc2626"
                            fontSize="9"
                            fontWeight="700"
                          >
                            CUT
                          </text>
                        )}
                      </g>
                    );
                  })}

                  {/* Nodes */}
                  {TOPOLOGY_NODES[selectedTopologyId].map((node, idx) => {
                    const isIsolated =
                      simulateLinkCut &&
                      ((selectedTopologyId === 'star' && idx === 1) ||
                        (selectedTopologyId === 'bus' && idx >= 2) ||
                        (selectedTopologyId === 'tree' && (idx === 1 || idx === 3 || idx === 4)));
                    return (
                      <g key={node.label}>
                        <circle
                          cx={node.x}
                          cy={node.y}
                          r={idx === 0 && (selectedTopologyId === 'star' || selectedTopologyId === 'tree') ? 21 : 17}
                          fill={isIsolated ? '#991b1b' : '#0f172a'}
                          stroke={isIsolated ? '#ef4444' : '#22d3ee'}
                          strokeWidth="2.2"
                        />
                        <text
                          x={node.x}
                          y={node.y + 3.5}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize="10"
                          fontWeight="600"
                        >
                          {node.label}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-xs dark:border-slate-800">
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    Link Failure Simulation:{' '}
                    {simulateLinkCut ? (
                      <span className="text-amber-600 dark:text-amber-400">
                        {selectedTopologyId === 'mesh'
                          ? 'Alternate Mesh Paths Active (0 Nodes Isolated)'
                          : selectedTopologyId === 'ring'
                          ? 'Reverse Ring Path Active (0 Nodes Isolated)'
                          : 'Downstream Segment Isolated'}
                      </span>
                    ) : (
                      <span className="text-emerald-700 dark:text-emerald-400">All Links Operational</span>
                    )}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">
                    {activeTopology.formula}
                  </span>
                </div>
              </div>
            </div>

            {/* Topology Analytical Details */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0B172A]">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                {activeTopology.name}
              </h3>
              <dl className="mt-5 space-y-4 text-sm">
                <div>
                  <dt className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">Fault Tolerance</dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-300">{activeTopology.faultTolerance}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-cyan-700 dark:text-cyan-400">Link Scaling Complexity</dt>
                  <dd className="mt-1 font-mono text-xs text-slate-800 dark:text-slate-200">
                    {activeTopology.cableComplexity}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Engineering Advantages</dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-300">{activeTopology.pros}</dd>
                </div>
                <div>
                  <dt className="text-xs font-semibold text-amber-700 dark:text-amber-400">Trade-Offs &amp; Constraints</dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-300">{activeTopology.cons}</dd>
                </div>
                <div className="border-t border-slate-200 pt-3 dark:border-slate-800">
                  <dt className="text-xs font-semibold text-slate-900 dark:text-white">Practical Deployment</dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-300">{activeTopology.realWorldUse}</dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* TAB 3: OSI 7-LAYER & TCP/IP STACK */}
        {activeTab === 'osi' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive 7-Layer Stack */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  OSI 7-Layer &amp; TCP/IP Stack
                </h3>
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Click any layer to inspect
                </span>
              </div>

              <div className="mt-4 space-y-2">
                {OSI_LAYERS.map((layer) => {
                  const selected = layer.number === selectedLayerNum;
                  return (
                    <button
                      key={layer.number}
                      type="button"
                      onClick={() => setSelectedLayerNum(layer.number)}
                      className={`flex w-full items-center justify-between gap-3 rounded-lg border px-4 py-3 text-left transition-colors ${
                        selected
                          ? 'border-cyan-600 bg-cyan-50 dark:border-cyan-400 dark:bg-cyan-950/50'
                          : 'border-slate-200 bg-slate-50/70 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#071120] dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`font-mono text-xs font-bold tabular-nums ${
                            selected ? 'text-cyan-700 dark:text-cyan-300' : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          L{layer.number}
                        </span>
                        <span className="font-display text-sm font-semibold text-slate-900 truncate dark:text-white">
                          {layer.name}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-xs shrink-0">
                        <span className="hidden sm:inline text-slate-500 dark:text-slate-400">
                          TCP/IP: {layer.tcpipLayer}
                        </span>
                        <span className="font-mono font-medium text-cyan-700 dark:text-cyan-400">
                          {layer.pdu}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layer Inspector & Packet Encapsulation Diagram */}
            <div className="flex flex-col gap-6 lg:col-span-6">
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B172A]">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                    Layer {activeLayer.number} · PDU: {activeLayer.pdu}
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    TCP/IP Equivalent: {activeLayer.tcpipLayer}
                  </span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {activeLayer.name} Layer
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {activeLayer.functionSummary}
                </p>

                <dl className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2 dark:border-slate-800">
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">Key Protocols</dt>
                    <dd className="mt-1 font-mono text-xs text-slate-900 dark:text-slate-100">
                      {activeLayer.protocols.join(' · ')}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">Network Hardware</dt>
                    <dd className="mt-1 text-xs text-slate-900 dark:text-slate-100">{activeLayer.hardware}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">Header Fields</dt>
                    <dd className="mt-1 font-mono text-xs text-cyan-700 dark:text-cyan-400">
                      {activeLayer.headerFields}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold text-slate-500 dark:text-slate-400">Practical Example</dt>
                    <dd className="mt-1 text-xs text-slate-700 dark:text-slate-300">{activeLayer.example}</dd>
                  </div>
                </dl>
              </div>

              {/* Encapsulation Flow Diagram */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B172A]">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                    Live Encapsulation Walkthrough
                  </h4>
                </div>
                <div className="mt-4 flex flex-col gap-2 font-mono text-xs">
                  <div className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-[#071120]">
                    <span className="text-slate-500 dark:text-slate-400">L7–L5</span>
                    <span className="font-semibold text-slate-900 dark:text-white">[ Application Data Payload ]</span>
                  </div>
                  <div className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-[#071120]">
                    <span className="text-slate-500 dark:text-slate-400">L4 Segment</span>
                    <span className="text-cyan-700 dark:text-cyan-400">[ TCP/UDP Port Header ] + Data</span>
                  </div>
                  <div className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-[#071120]">
                    <span className="text-slate-500 dark:text-slate-400">L3 Packet</span>
                    <span className="text-cyan-700 dark:text-cyan-400">[ IPv4/IPv6 Src &amp; Dst ] + Segment</span>
                  </div>
                  <div className="flex items-center justify-between rounded border border-slate-200 bg-slate-50 px-3 py-2 dark:border-slate-800 dark:bg-[#071120]">
                    <span className="text-slate-500 dark:text-slate-400">L2 Frame</span>
                    <span className="text-cyan-700 dark:text-cyan-400">[ MAC Header ] + Packet + [ FCS CRC ]</span>
                  </div>
                  <div className="flex items-center justify-between rounded border border-cyan-500/40 bg-cyan-50/70 px-3 py-2 dark:border-cyan-500/30 dark:bg-cyan-950/30">
                    <span className="text-cyan-800 dark:text-cyan-300">L1 Physical</span>
                    <span className="font-semibold text-cyan-900 dark:text-cyan-200">
                      10110010 01101101 ... (Light / Voltage / RF)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: IPV4 / IPV6 & SUBNET CALCULATOR */}
        {activeTab === 'addressing' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive CIDR Subnet Calculator */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Interactive IPv4 CIDR Subnet Calculator
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Test any IPv4 address and prefix length to compute subnet boundaries in real time.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ipv4-input" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    IPv4 Address
                  </label>
                  <input
                    id="ipv4-input"
                    type="text"
                    value={ipv4Input}
                    onChange={(e) => setIpv4Input(e.target.value)}
                    placeholder="192.168.24.67"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-[#071120] dark:text-white"
                  />
                </div>

                <div>
                  <label htmlFor="cidr-slider" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    CIDR Prefix Length: <span className="font-mono font-bold text-cyan-700 dark:text-cyan-400">/{cidrPrefix}</span>
                  </label>
                  <input
                    id="cidr-slider"
                    type="range"
                    min={8}
                    max={30}
                    value={cidrPrefix}
                    onChange={(e) => setCidrPrefix(Number(e.target.value))}
                    className="mt-3 w-full accent-cyan-600 dark:accent-cyan-400"
                  />
                </div>
              </div>

              {subnetResult ? (
                <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 font-mono text-xs dark:border-slate-800 dark:bg-[#071120]">
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Network Address</span>
                    <p className="mt-0.5 text-sm font-semibold text-cyan-700 tabular-nums dark:text-cyan-400">
                      {subnetResult.network}/{cidrPrefix}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Broadcast Address</span>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                      {subnetResult.broadcast}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Subnet Mask</span>
                    <p className="mt-0.5 text-slate-800 tabular-nums dark:text-slate-200">{subnetResult.mask}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Wildcard Mask</span>
                    <p className="mt-0.5 text-slate-800 tabular-nums dark:text-slate-200">{subnetResult.wildcard}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Usable Host Range</span>
                    <p className="mt-0.5 text-slate-800 tabular-nums dark:text-slate-200">
                      {subnetResult.firstHost} – {subnetResult.lastHost}
                    </p>
                  </div>
                  <div>
                    <span className="text-slate-500 dark:text-slate-400">Usable Hosts</span>
                    <p className="mt-0.5 text-sm font-semibold text-emerald-700 tabular-nums dark:text-emerald-400">
                      {subnetResult.usableHosts.toLocaleString()} hosts
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
                  Enter a valid dotted-decimal IPv4 address (e.g., 10.20.40.15).
                </div>
              )}
            </div>

            {/* IPv4 vs IPv6 Architecture Table */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                IPv4 vs. IPv6 Architectural Comparison
              </h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                Transitioning from 32-bit NAT-constrained pools to 128-bit end-to-end addressing.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2 pr-3 font-semibold">Feature</th>
                      <th className="py-2 pr-3 font-semibold">IPv4 (RFC 791)</th>
                      <th className="py-2 font-semibold">IPv6 (RFC 8200)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Address Size</td>
                      <td className="py-2.5 pr-3 font-mono text-slate-700 dark:text-slate-300">32-bit (4.29B)</td>
                      <td className="py-2.5 font-mono text-cyan-700 dark:text-cyan-400">128-bit (3.4×10³⁸)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Notation</td>
                      <td className="py-2.5 pr-3 font-mono text-slate-700 dark:text-slate-300">192.0.2.10</td>
                      <td className="py-2.5 font-mono text-cyan-700 dark:text-cyan-400">2001:db8::10</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Header Format</td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">20–60B Variable</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300">40B Fixed (No Checksum)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Auto-Config</td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">DHCPv4 Stateful</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300">SLAAC + DHCPv6</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Broadcast</td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">Supported (ARP)</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300">Replaced by Multicast (NDP)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Security</td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">Optional IPsec</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300">Native IPsec &amp; SEND</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: HARDWARE, SECURITY & MEDIA */}
        {activeTab === 'hardware' && (
          <div className="mt-8 space-y-8">
            <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
              {/* Hardware Illustration */}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-[#0B172A] lg:col-span-5 dark:border-slate-800">
                {!hwImgError ? (
                  <img
                    src="/src/assets/images/networking_hardware_stack_1795882016937.jpg"
                    alt="Enterprise networking hardware including modular core router, gigabit fiber switch, next-gen firewall, and SFP+ optical transceivers"
                    referrerPolicy="no-referrer"
                    onError={() => setHwImgError(true)}
                    className="h-full min-h-[240px] w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[240px] flex-col items-center justify-center p-6 text-center">
                    <Server className="h-10 w-10 text-cyan-400" aria-hidden="true" />
                    <p className="mt-2 font-display text-base font-semibold text-white">
                      Core Routing, Switching &amp; Firewall Hardware
                    </p>
                  </div>
                )}
              </div>

              {/* Hardware Matrix */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B172A]">
                <div className="flex items-center gap-2">
                  <Cpu className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Routers, Switches, Modems &amp; Firewalls
                  </h3>
                </div>
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {HARDWARE_ITEMS.map((item) => (
                    <div key={item.name} className="py-3.5 first:pt-0 last:pb-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="font-display text-sm font-bold text-slate-900 dark:text-white">
                          {item.name}
                        </h4>
                        <span className="font-mono text-xs text-cyan-700 dark:text-cyan-400">
                          {item.osiLayer}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{item.primaryRole}</p>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-200">Forwarding:</span>{' '}
                        {item.forwardingBasis} · {item.exampleSpec}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Security & Wired vs Wireless */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Network Security Architecture
                  </h3>
                </div>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#071120]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>TLS 1.3 &amp; IPsec</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      1-RTT cryptographic handshakes with Perfect Forward Secrecy (ECDHE) and AEAD
                      ciphers protect data in transit against interception.
                    </p>
                  </div>
                  <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#071120]">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Zero-Trust Segmentation</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                      Replaces implicit perimeter trust with micro-segmented VLANs, 802.1X NAC,
                      mTLS identity verification, and stateful IDS/IPS anomaly inspection.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
                <div className="flex items-center gap-2">
                  <Wifi className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Wired vs. Wireless Networks
                  </h3>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                        <th className="py-2 pr-3 font-semibold">Medium</th>
                        <th className="py-2 pr-3 font-semibold">Peak Rate</th>
                        <th className="py-2 pr-3 font-semibold">Reach</th>
                        <th className="py-2 font-semibold">Noise Immunity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">Cat6a / Cat8 Copper</td>
                        <td className="py-2 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">10 – 40 Gbps</td>
                        <td className="py-2 pr-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">30 – 100 m</td>
                        <td className="py-2 text-slate-600 dark:text-slate-300">Moderate (Shielded)</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">Single-Mode Fiber</td>
                        <td className="py-2 pr-3 font-mono tabular-nums text-cyan-700 dark:text-cyan-400">100G – 400G+</td>
                        <td className="py-2 pr-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">40 – 100+ km</td>
                        <td className="py-2 text-emerald-700 dark:text-emerald-400">Immune to EMI</td>
                      </tr>
                      <tr>
                        <td className="py-2 pr-3 font-semibold text-slate-900 dark:text-white">Wi-Fi 6E / Wi-Fi 7</td>
                        <td className="py-2 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">9.6 – 46 Gbps</td>
                        <td className="py-2 pr-3 font-mono tabular-nums text-slate-600 dark:text-slate-300">15 – 50 m</td>
                        <td className="py-2 text-amber-700 dark:text-amber-400">Shared RF Contention</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
