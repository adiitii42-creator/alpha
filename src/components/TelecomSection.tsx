import React, { useMemo, useState } from 'react';
import { Globe, Radio, Satellite, Signal, Waves } from 'lucide-react';
import { MOBILE_GENERATIONS, SATELLITE_ORBITS } from '../data/platformData';

export type TelecomTab = 'signals' | 'fiber' | 'mobile' | 'satellite';
type ModulationScheme = 'AM' | 'FM' | 'ASK' | 'FSK' | 'PSK';

interface TelecomSectionProps {
  activeTab: TelecomTab;
  onTabChange: (tab: TelecomTab) => void;
}

const SPEED_OF_LIGHT_KM_PER_MS = 299.792458;

export const TelecomSection: React.FC<TelecomSectionProps> = ({ activeTab, onTabChange }) => {
  const [scheme, setScheme] = useState<ModulationScheme>('PSK');
  const [carrierFreq, setCarrierFreq] = useState(6);
  const [bandwidthMhz, setBandwidthMhz] = useState(20);
  const [snrDb, setSnrDb] = useState(24);
  const [selectedGen, setSelectedGen] = useState('5G');
  const [selectedOrbitId, setSelectedOrbitId] = useState<'leo' | 'meo' | 'geo'>('leo');
  const [customAltitudeKm, setCustomAltitudeKm] = useState(550);
  const [telecomImgError, setTelecomImgError] = useState(false);

  const tabs: { id: TelecomTab; label: string }[] = [
    { id: 'signals', label: 'Signals & Modulation Lab' },
    { id: 'fiber', label: 'Optical Fiber & Duplexing' },
    { id: 'mobile', label: 'Mobile 2G–5G Evolution' },
    { id: 'satellite', label: 'Satellites & Internet BGP' },
  ];

  // Shannon-Hartley & Nyquist Capacity calculations
  const capacityMetrics = useMemo(() => {
    const snrLinear = Math.pow(10, snrDb / 10);
    const shannonMbps = bandwidthMhz * Math.log2(1 + snrLinear);
    const nyquistQam64Mbps = 2 * bandwidthMhz * Math.log2(64);
    return {
      snrLinear: snrLinear.toFixed(1),
      shannonMbps: shannonMbps.toFixed(1),
      nyquistQam64Mbps: nyquistQam64Mbps.toFixed(1),
    };
  }, [bandwidthMhz, snrDb]);

  // SVG Waveform path generator for Analog & Digital Modulation
  const wavePaths = useMemo(() => {
    const width = 560;
    const height = 140;
    const midY = height / 2;
    const bits = [1, 0, 1, 1, 0, 0, 1, 0];
    const samples = 280;

    let carrierPoints = '';
    let basebandPoints = '';

    for (let i = 0; i <= samples; i++) {
      const t = i / samples; // 0..1
      const x = t * width;
      const bitIdx = Math.min(bits.length - 1, Math.floor(t * bits.length));
      const bitVal = bits[bitIdx];

      // Baseband signal
      const analogMsg = Math.sin(2 * Math.PI * 2 * t);
      const baseY =
        scheme === 'AM' || scheme === 'FM'
          ? midY - analogMsg * 34
          : midY - (bitVal === 1 ? 32 : -32);
      basebandPoints += `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${baseY.toFixed(1)} `;

      // Modulated carrier
      let y = midY;
      const omega = 2 * Math.PI * carrierFreq * 2;
      if (scheme === 'AM') {
        const amp = 26 * (1 + 0.65 * analogMsg);
        y = midY - amp * Math.sin(omega * t);
      } else if (scheme === 'FM') {
        const phase = omega * t + 3.2 * Math.sin(2 * Math.PI * 2 * t);
        y = midY - 40 * Math.sin(phase);
      } else if (scheme === 'ASK') {
        const amp = bitVal === 1 ? 42 : 8;
        y = midY - amp * Math.sin(omega * t);
      } else if (scheme === 'FSK') {
        const freqMult = bitVal === 1 ? 1.55 : 0.6;
        y = midY - 40 * Math.sin(omega * freqMult * t);
      } else {
        // PSK (BPSK 180-degree phase shift)
        const phaseShift = bitVal === 1 ? 0 : Math.PI;
        y = midY - 40 * Math.sin(omega * t + phaseShift);
      }
      carrierPoints += `${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)} `;
    }

    return { carrierPoints, basebandPoints, bits };
  }, [scheme, carrierFreq]);

  const activeOrbit = SATELLITE_ORBITS.find((o) => o.id === selectedOrbitId) || SATELLITE_ORBITS[0];
  const customOneWayMs = (customAltitudeKm / SPEED_OF_LIGHT_KM_PER_MS).toFixed(2);
  const customDoubleHopRttMs = ((customAltitudeKm * 4) / SPEED_OF_LIGHT_KM_PER_MS + 18).toFixed(1);

  return (
    <section id="telecom" className="border-b border-slate-200 py-14 dark:border-slate-800/80">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header + Tabs */}
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-700 dark:text-cyan-400">
              Section 02 · Telecommunication Systems
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance dark:text-white">
              Electromagnetic Spectrum, Fiber Photonics &amp; Global Wireless
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Examine how analog and digital information travels across optical fiber cores, 5G
              beamforming arrays, orbital satellite links, and BGP autonomous internet backbones.
            </p>
          </div>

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

        {/* Visual Schematic Banner */}
        <div className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-[#0B172A] dark:border-slate-800">
          <div className="grid grid-cols-1 items-stretch lg:grid-cols-12">
            <div className="lg:col-span-7">
              {!telecomImgError ? (
                <img
                  src="/src/assets/images/telecom_fiber_satellite_1795882018350.jpg"
                  alt="Cross-section diagrams of optical fiber core total internal reflection, 5G phased-array beamforming, and LEO satellite ground station link"
                  referrerPolicy="no-referrer"
                  onError={() => setTelecomImgError(true)}
                  className="h-full max-h-72 w-full object-cover"
                />
              ) : (
                <div className="flex h-full min-h-[220px] flex-col items-center justify-center p-8 text-center">
                  <Radio className="h-10 w-10 text-cyan-400" aria-hidden="true" />
                  <p className="mt-2 font-display text-base font-semibold text-white">
                    Optical Fiber, 5G Phased Array &amp; Satellite Link Architecture
                  </p>
                </div>
              )}
            </div>
            <div className="flex flex-col justify-center p-6 lg:col-span-5">
              <p className="text-xs font-medium text-cyan-400">
                Shannon Communication System Model
              </p>
              <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                Transmitter · Channel · Noise · Receiver
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">
                Every telecommunication system encodes a source message into physical waveforms
                adapted to the transmission channel (silica fiber, coaxial copper, or free-space
                RF), overcoming attenuation, thermal noise, and multipath fading to recover bits at
                the destination.
              </p>
              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-slate-800 pt-3 font-mono text-xs">
                <div>
                  <span className="text-slate-400">Guided</span>
                  <p className="font-semibold text-white">SMF Fiber</p>
                </div>
                <div>
                  <span className="text-slate-400">Terrestrial RF</span>
                  <p className="font-semibold text-white">5G mmWave</p>
                </div>
                <div>
                  <span className="text-slate-400">Orbital</span>
                  <p className="font-semibold text-white">LEO / GEO</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* TAB 1: SIGNALS & MODULATION LAB */}
        {activeTab === 'signals' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Live Modulation Waveform Visualizer */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Waves className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                    Analog &amp; Digital Modulation Explorer
                  </h3>
                </div>
                <div className="flex flex-wrap gap-1">
                  {(['AM', 'FM', 'ASK', 'FSK', 'PSK'] as ModulationScheme[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setScheme(m)}
                      className={`rounded-md px-2.5 py-1 font-mono text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                        scheme === m
                          ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-[#071120] dark:text-slate-300 dark:hover:bg-slate-800'
                      }`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                {scheme === 'AM' && 'Amplitude Modulation (Analog): Carrier amplitude varies smoothly with the continuous analog baseband signal.'}
                {scheme === 'FM' && 'Frequency Modulation (Analog): Carrier instantaneous frequency shifts proportionally to analog message amplitude.'}
                {scheme === 'ASK' && 'Amplitude-Shift Keying (Digital): Binary 1 and 0 bits switch the carrier between high and low amplitude states.'}
                {scheme === 'FSK' && 'Frequency-Shift Keying (Digital): Binary 1 transmits at a higher mark frequency while 0 transmits at a lower space frequency.'}
                {scheme === 'PSK' && 'Phase-Shift Keying (Digital BPSK): Each 1-to-0 bit transition inverts the carrier phase by 180 degrees for high noise resilience.'}
              </p>

              {/* Modulated Waveform SVG */}
              <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#071120]">
                {scheme !== 'AM' && scheme !== 'FM' && (
                  <div className="mb-2 grid grid-cols-8 text-center font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                    {wavePaths.bits.map((b, idx) => (
                      <span key={idx}>{b}</span>
                    ))}
                  </div>
                )}

                <svg viewBox="0 0 560 140" className="h-36 w-full" role="img" aria-label={`${scheme} signal waveform`}>
                  <line x1="0" y1="70" x2="560" y2="70" stroke="currentColor" className="text-slate-300 dark:text-slate-700" strokeDasharray="4 4" />
                  <path
                    d={wavePaths.basebandPoints}
                    fill="none"
                    stroke="currentColor"
                    className="text-slate-400 dark:text-slate-600"
                    strokeWidth="1.5"
                    strokeDasharray="3 3"
                  />
                  <path
                    d={wavePaths.carrierPoints}
                    fill="none"
                    stroke="#06b6d4"
                    strokeWidth="2.2"
                  />
                </svg>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-3 dark:border-slate-800">
                  <label className="flex items-center gap-3 text-xs text-slate-700 dark:text-slate-300">
                    <span>Carrier Cycles: <strong className="font-mono text-cyan-700 dark:text-cyan-400">{carrierFreq}×</strong></span>
                    <input
                      type="range"
                      min={3}
                      max={12}
                      value={carrierFreq}
                      onChange={(e) => setCarrierFreq(Number(e.target.value))}
                      className="accent-cyan-600 dark:accent-cyan-400"
                    />
                  </label>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Dashed: Baseband · Solid Cyan: Modulated Carrier
                  </span>
                </div>
              </div>
            </div>

            {/* Shannon-Hartley & Signal Impairments */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex items-center gap-2">
                <Signal className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Shannon-Hartley Capacity Lab
                </h3>
              </div>
              <p className="mt-2 font-mono text-xs text-cyan-700 dark:text-cyan-400">
                C = B · log₂(1 + S/N)
              </p>

              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor="bw-slider" className="text-slate-700 dark:text-slate-300">Channel Bandwidth (B)</label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">{bandwidthMhz} MHz</span>
                  </div>
                  <input
                    id="bw-slider"
                    type="range"
                    min={5}
                    max={160}
                    step={5}
                    value={bandwidthMhz}
                    onChange={(e) => setBandwidthMhz(Number(e.target.value))}
                    className="mt-1.5 w-full accent-cyan-600 dark:accent-cyan-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-xs">
                    <label htmlFor="snr-slider" className="text-slate-700 dark:text-slate-300">Signal-to-Noise Ratio (SNR)</label>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums dark:text-white">{snrDb} dB</span>
                  </div>
                  <input
                    id="snr-slider"
                    type="range"
                    min={3}
                    max={40}
                    value={snrDb}
                    onChange={(e) => setSnrDb(Number(e.target.value))}
                    className="mt-1.5 w-full accent-cyan-600 dark:accent-cyan-400"
                  />
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#071120]">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Shannon Max Limit</p>
                  <p className="mt-1 font-mono text-lg font-bold text-cyan-700 tabular-nums dark:text-cyan-400">
                    {capacityMetrics.shannonMbps} Mbps
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Nyquist (64-QAM)</p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                    {capacityMetrics.nyquistQam64Mbps} Mbps
                  </p>
                </div>
              </div>

              <div className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                <p><strong className="text-slate-900 dark:text-white">Attenuation:</strong> Loss of signal strength over distance (measured in dB/km).</p>
                <p><strong className="text-slate-900 dark:text-white">Dispersion &amp; Crosstalk:</strong> Pulse spreading in fiber and electromagnetic coupling in adjacent copper pairs.</p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: OPTICAL FIBER & DUPLEXING */}
        {activeTab === 'fiber' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Optical Fiber Communication
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Optical fiber guides modulated infrared laser pulses (1310 nm &amp; 1550 nm) inside a
                high-purity silica glass core surrounded by lower-refractive-index cladding via Total
                Internal Reflection.
              </p>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                      <th className="py-2 pr-3 font-semibold">Parameter</th>
                      <th className="py-2 pr-3 font-semibold">Single-Mode (SMF)</th>
                      <th className="py-2 font-semibold">Multi-Mode (MMF)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Core / Cladding</td>
                      <td className="py-2.5 pr-3 font-mono text-cyan-700 dark:text-cyan-400">9 µm / 125 µm</td>
                      <td className="py-2.5 font-mono text-slate-700 dark:text-slate-300">50 or 62.5 µm / 125 µm</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Light Source</td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">Coherent Laser Diode</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300">VCSEL / LED</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Reach</td>
                      <td className="py-2.5 pr-3 font-mono text-slate-700 dark:text-slate-300">40 – 120 km unrepeated</td>
                      <td className="py-2.5 font-mono text-slate-700 dark:text-slate-300">100 – 550 m (OM4/OM5)</td>
                    </tr>
                    <tr>
                      <td className="py-2.5 pr-3 font-semibold text-slate-900 dark:text-white">Multiplexing</td>
                      <td className="py-2.5 pr-3 text-slate-600 dark:text-slate-300">DWDM (80+ wavelengths)</td>
                      <td className="py-2.5 text-slate-600 dark:text-slate-300">SWDM (4 wavelengths)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Communication Systems: Duplexing &amp; Multiplexing
              </h3>
              <div className="mt-4 space-y-4 text-xs">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#071120]">
                  <h4 className="font-semibold text-cyan-700 dark:text-cyan-400">
                    Transmission Directionality
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-slate-600 dark:text-slate-300">
                    <li><strong className="text-slate-900 dark:text-white">Simplex:</strong> Unidirectional flow only (e.g., FM radio broadcast, telemetry beacons).</li>
                    <li><strong className="text-slate-900 dark:text-white">Half-Duplex:</strong> Bidirectional, one direction at a time (e.g., walkie-talkies, legacy Wi-Fi CSMA/CA).</li>
                    <li><strong className="text-slate-900 dark:text-white">Full-Duplex:</strong> Simultaneous transmit and receive on separate pairs/wavelengths (e.g., Switched Ethernet, 5G FDD).</li>
                  </ul>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#071120]">
                  <h4 className="font-semibold text-cyan-700 dark:text-cyan-400">
                    Channel Multiplexing Techniques
                  </h4>
                  <ul className="mt-2 space-y-1.5 text-slate-600 dark:text-slate-300">
                    <li><strong className="text-slate-900 dark:text-white">FDM / OFDMA:</strong> Splits spectrum into orthogonal frequency subcarriers (4G/5G/Wi-Fi 6).</li>
                    <li><strong className="text-slate-900 dark:text-white">TDM:</strong> Assigns repeating microsecond time slots per channel (SONET/SDH, 2G GSM).</li>
                    <li><strong className="text-slate-900 dark:text-white">WDM / DWDM:</strong> Combines distinct laser colors (1530–1565 nm C-band) down one fiber strand.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MOBILE 2G-5G */}
        {activeTab === 'mobile' && (
          <div className="mt-8 space-y-6">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {MOBILE_GENERATIONS.map((gen) => (
                <button
                  key={gen.gen}
                  type="button"
                  onClick={() => setSelectedGen(gen.gen)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    selectedGen === gen.gen
                      ? 'border-cyan-600 bg-cyan-50 dark:border-cyan-400 dark:bg-cyan-950/40'
                      : 'border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-800 dark:bg-[#0B172A] dark:hover:bg-slate-800/40'
                  }`}
                >
                  <p className="font-mono text-xs text-slate-500 dark:text-slate-400">{gen.era}</p>
                  <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                    {gen.gen}
                  </p>
                  <p className="mt-1 font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                    {gen.peakDownload}
                  </p>
                </button>
              ))}
            </div>

            {(() => {
              const g = MOBILE_GENERATIONS.find((item) => item.gen === selectedGen) || MOBILE_GENERATIONS[3];
              return (
                <div className="rounded-xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B172A]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {g.gen} Cellular Architecture — {g.architecture}
                    </h3>
                    <span className="font-mono text-xs font-semibold text-cyan-700 dark:text-cyan-400">
                      Latency: {g.typicalLatency}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{g.keyMilestone}</p>
                  <p className="mt-2 font-mono text-xs text-slate-500 dark:text-slate-400">
                    Radio Access &amp; Modulation: {g.modulationAccess}
                  </p>
                </div>
              );
            })()}

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B172A]">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 pr-3 font-semibold">Gen</th>
                    <th className="py-2 pr-3 font-semibold">Architecture</th>
                    <th className="py-2 pr-3 font-semibold">Peak Download</th>
                    <th className="py-2 pr-3 font-semibold">Latency</th>
                    <th className="py-2 font-semibold">Access / Modulation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {MOBILE_GENERATIONS.map((m) => (
                    <tr key={m.gen} className={selectedGen === m.gen ? 'bg-cyan-50/50 dark:bg-cyan-950/25' : ''}>
                      <td className="py-3 pr-3 font-display font-bold text-cyan-700 dark:text-cyan-400">{m.gen}</td>
                      <td className="py-3 pr-3 text-slate-800 dark:text-slate-200">{m.architecture}</td>
                      <td className="py-3 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">{m.peakDownload}</td>
                      <td className="py-3 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300">{m.typicalLatency}</td>
                      <td className="py-3 font-mono text-slate-600 dark:text-slate-400">{m.modulationAccess}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB 4: SATELLITES, WIRELESS & INTERNET TRANSMISSION */}
        {activeTab === 'satellite' && (
          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Satellite Orbital Delay Lab */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex items-center gap-2">
                <Satellite className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Satellite Communication &amp; Orbital Latency Calculator
                </h3>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                {SATELLITE_ORBITS.map((orbit) => (
                  <button
                    key={orbit.id}
                    type="button"
                    onClick={() => {
                      setSelectedOrbitId(orbit.id);
                      setCustomAltitudeKm(orbit.altitudeKm);
                    }}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                      selectedOrbitId === orbit.id
                        ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-[#071120] dark:text-slate-300'
                    }`}
                  >
                    {orbit.name}
                  </button>
                ))}
              </div>

              <div className="mt-5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="orbit-alt" className="text-slate-700 dark:text-slate-300">
                    Orbital Altitude Above Ground
                  </label>
                  <span className="font-mono font-bold text-cyan-700 tabular-nums dark:text-cyan-400">
                    {customAltitudeKm.toLocaleString()} km
                  </span>
                </div>
                <input
                  id="orbit-alt"
                  type="range"
                  min={350}
                  max={36000}
                  step={50}
                  value={customAltitudeKm}
                  onChange={(e) => setCustomAltitudeKm(Number(e.target.value))}
                  className="mt-2 w-full accent-cyan-600 dark:accent-cyan-400"
                />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-[#071120]">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">One-Way Speed-of-Light Delay</p>
                  <p className="mt-1 font-mono text-lg font-bold text-slate-900 tabular-nums dark:text-white">
                    {customOneWayMs} ms
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Estimated End-to-End RTT</p>
                  <p className="mt-1 font-mono text-lg font-bold text-cyan-700 tabular-nums dark:text-cyan-400">
                    {customDoubleHopRttMs} ms
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                <strong className="text-slate-900 dark:text-white">{activeOrbit.name}:</strong>{' '}
                {activeOrbit.coverageFootprint}. Constellation: {activeOrbit.constellationSize}. Used for{' '}
                {activeOrbit.applications}
              </p>
            </div>

            {/* Wireless Tech & Internet Data Transmission */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex items-center gap-2">
                <Globe className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Wireless Technologies &amp; Internet Transmission
                </h3>
              </div>

              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#071120]">
                  <p className="font-semibold text-cyan-700 dark:text-cyan-400">Short &amp; Long-Range Wireless</p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    BLE 5.3 (2.4 GHz IoT), Zigbee mesh (802.15.4), LoRaWAN (sub-GHz 10+ km LPWAN), and
                    point-to-point Microwave/E-Band backhaul (70–80 GHz) bridge last-mile endpoints.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-[#071120]">
                  <p className="font-semibold text-cyan-700 dark:text-cyan-400">Internet &amp; Global Data Transmission</p>
                  <p className="mt-1 text-slate-600 dark:text-slate-300">
                    The global internet operates as a mesh of Autonomous Systems (AS) exchanging routes
                    via Border Gateway Protocol (BGP-4). Traffic crosses Internet Exchange Points (IXPs),
                    MPLS traffic-engineered cores, and subsea optical fiber cables carrying 99% of
                    intercontinental data.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
