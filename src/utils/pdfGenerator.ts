import { Chart, ChartConfiguration } from 'chart.js/auto';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  ANALYTICS_PROFILES,
  AnalyticsProfile,
  HARDWARE_ITEMS,
  MOBILE_GENERATIONS,
  NETWORK_SCOPES,
  OSI_LAYERS,
  SATELLITE_ORBITS,
} from '../data/platformData';

export interface PdfReportOptions {
  profileId?: AnalyticsProfile['id'];
  timeframe?: '24h' | '7d' | '30d';
  includeNetworking?: boolean;
  includeTelecom?: boolean;
  includeAnalytics?: boolean;
  authorNote?: string;
}

const NAVY: [number, number, number] = [11, 23, 42];
const SLATE: [number, number, number] = [51, 65, 85];
const MUTED: [number, number, number] = [100, 116, 139];
const CYAN: [number, number, number] = [8, 145, 178];
const LIGHT_BG: [number, number, number] = [248, 250, 252];
const BORDER: [number, number, number] = [226, 232, 240];

function renderOffscreenChart(
  width: number,
  height: number,
  config: ChartConfiguration
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // White backdrop so transparent chart areas look crisp on A4 paper
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);

  const chart = new Chart(ctx, {
    ...config,
    options: {
      ...(config.options ?? {}),
      animation: false,
      responsive: false,
      devicePixelRatio: 2,
    },
  });

  const dataUrl = canvas.toDataURL('image/png', 1.0);
  chart.destroy();
  return dataUrl;
}

function addSectionHeading(doc: jsPDF, num: string, title: string, y: number): number {
  doc.setFillColor(...CYAN);
  doc.rect(16, y - 4, 3, 7, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(...NAVY);
  doc.text(`${num}  ${title}`, 22, y + 1.5);
  doc.setDrawColor(...BORDER);
  doc.setLineWidth(0.3);
  doc.line(16, y + 5, 194, y + 5);
  return y + 12;
}

function addSubHeading(doc: jsPDF, title: string, y: number): number {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...CYAN);
  doc.text(title, 16, y);
  return y + 6;
}

function addBodyParagraph(doc: jsPDF, text: string, y: number, maxWidth = 178): number {
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(...SLATE);
  const lines = doc.splitTextToSize(text, maxWidth) as string[];
  doc.text(lines, 16, y, { lineHeightFactor: 1.45 });
  return y + lines.length * 4.8 + 3;
}

export async function generatePdfReport(options: PdfReportOptions = {}): Promise<string> {
  const {
    profileId = 'core-fra',
    timeframe = '24h',
    includeNetworking = true,
    includeTelecom = true,
    includeAnalytics = true,
    authorNote = '',
  } = options;

  const profile = ANALYTICS_PROFILES.find((p) => p.id === profileId) || ANALYTICS_PROFILES[0];
  const series = profile.timeframes[timeframe];
  const generatedDate = new Date().toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  // ==========================================
  // PAGE 1: COVER PAGE
  // ==========================================
  doc.setFillColor(...NAVY);
  doc.rect(0, 0, 210, 108, 'F');

  // Subtle geometric grid accent lines on cover
  doc.setDrawColor(20, 45, 80);
  doc.setLineWidth(0.25);
  for (let gx = 16; gx < 210; gx += 16) {
    doc.line(gx, 0, gx, 108);
  }
  for (let gy = 16; gy < 108; gy += 16) {
    doc.line(0, gy, 210, gy);
  }

  // Cyan top accent rule
  doc.setFillColor(...CYAN);
  doc.rect(16, 22, 24, 1.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(34, 211, 238);
  doc.text('TECHNICAL REFERENCE & PERFORMANCE EDITION', 16, 31);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(255, 255, 255);
  doc.text('Network & Telecom', 16, 46);
  doc.text('Analytics Hub', 16, 57);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11.5);
  doc.setTextColor(203, 213, 225);
  const coverDesc = doc.splitTextToSize(
    'Comprehensive Engineering Report: Computer Networking Architectures, Telecommunication Systems, and Simulated Network Telemetry Analysis.',
    165
  ) as string[];
  doc.text(coverDesc, 16, 70, { lineHeightFactor: 1.45 });

  // Cover Metadata Card
  doc.setFillColor(...LIGHT_BG);
  doc.setDrawColor(...BORDER);
  doc.roundedRect(16, 122, 178, 56, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(...NAVY);
  doc.text('Report Specification & Active Scope', 22, 132);

  autoTable(doc, {
    startY: 136,
    margin: { left: 22, right: 22 },
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 2, textColor: SLATE },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: NAVY, cellWidth: 48 },
      1: { cellWidth: 118 },
    },
    body: [
      ['Generated Timestamp', generatedDate],
      ['Selected Node Profile', `${profile.label} (${profile.location})`],
      ['Telemetry Window', timeframe === '24h' ? '24-Hour Intraday Window' : timeframe === '7d' ? '7-Day Weekly Window' : '30-Day Monthly Window'],
      ['Telemetry Basis', 'Simulated Engineering Dataset (Modeled Baseline)'],
      ['Document Standard', 'ISO A4 (210 × 297 mm) · Automated Client-Side Export'],
    ],
  });

  // Table of Contents on Cover Page
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...NAVY);
  doc.text('Report Contents', 16, 194);
  doc.setDrawColor(...BORDER);
  doc.line(16, 197, 194, 197);

  const tocItems = [
    ['01', 'Introduction to Computer Networking & Scope Taxonomy', 'Page 2'],
    ...(includeNetworking ? [['02', 'Computer Networking Concepts: OSI, TCP/IP, IP Addressing & Hardware', 'Page 3']] : []),
    ...(includeTelecom ? [['03', 'Telecommunication Technologies: Signals, Fiber, 2G–5G & Satellites', 'Page 4']] : []),
    ...(includeAnalytics ? [['04', 'Network Performance Analytics & Visual Telemetry Charts', 'Pages 5–6']] : []),
    ['05', 'Key Findings, Observations, Conclusion & Technical References', includeAnalytics ? 'Page 7' : 'Final Page'],
  ];

  autoTable(doc, {
    startY: 201,
    margin: { left: 16, right: 16 },
    theme: 'plain',
    styles: { fontSize: 9.5, cellPadding: 2.6, textColor: SLATE },
    columnStyles: {
      0: { fontStyle: 'bold', textColor: CYAN, cellWidth: 14 },
      1: { cellWidth: 136 },
      2: { halign: 'right', textColor: MUTED, cellWidth: 28 },
    },
    body: tocItems,
  });

  if (authorNote.trim()) {
    doc.setFont('helvetica', 'italic');
    doc.setFontSize(9);
    doc.setTextColor(...MUTED);
    doc.text(`Engineer Note: ${authorNote.trim().slice(0, 120)}`, 16, 266);
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...MUTED);
  doc.text('Network & Telecom Analytics Hub · Technical Documentation & Simulated Telemetry Report', 16, 282);

  // ==========================================
  // PAGE 2: INTRODUCTION TO NETWORKING
  // ==========================================
  doc.addPage();
  let y = 26;
  y = addSectionHeading(doc, '01', 'Introduction to Computer Networking', y);
  y = addBodyParagraph(
    doc,
    'Modern computer networks interconnect autonomous computing nodes over copper, optical fiber, and wireless radio media using layered packet-switched protocols. Unlike legacy circuit-switched voice networks that reserve dedicated physical channels for the duration of a session, packet switching segments digital payloads into discrete frames and packets, maximizing link utilization through statistical multiplexing.',
    y
  );
  y = addBodyParagraph(
    doc,
    'Network engineering balances four foundational performance dimensions: throughput (delivered data rate in bps), propagation and queuing latency (round-trip time in milliseconds), jitter (inter-packet delay variation), and packet loss ratio. Enterprise and carrier architectures categorize deployments by geographic reach and administrative ownership into PAN, LAN, MAN, and WAN tiers.',
    y
  );

  y = addSubHeading(doc, '1.1 Network Scope Classification (PAN, LAN, MAN, WAN)', y + 2);
  autoTable(doc, {
    startY: y,
    margin: { left: 16, right: 16 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.5, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8.3, textColor: SLATE, cellPadding: 2.5 },
    alternateRowStyles: { fillColor: LIGHT_BG },
    head: [['Scope', 'Full Name', 'Typical Reach', 'Core Technologies', 'Latency']],
    body: NETWORK_SCOPES.map((s) => [s.acronym, s.fullName, s.typicalRange, s.technologies, s.latencyRange]),
  });

  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 10;
  y = addSubHeading(doc, '1.2 Core Network Topologies & Resilience Characteristics', y);
  autoTable(doc, {
    startY: y,
    margin: { left: 16, right: 16 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.5, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8.2, textColor: SLATE, cellPadding: 2.5 },
    alternateRowStyles: { fillColor: LIGHT_BG },
    head: [['Topology', 'Link Scaling', 'Fault Tolerance Profile', 'Primary Deployment']],
    body: [
      ['Star', 'Links = n', 'Edge-isolated; relies on central switch redundancy', 'Enterprise access switches & WLANs'],
      ['Full Mesh', 'Links = n(n-1)/2', 'Highest resilience; multiple alternate routing paths', 'Core BGP backbones & Spine-Leaf DC'],
      ['Ring', 'Links = n', 'High with dual counter-rotating protection (SONET)', 'Metro optical transport rings'],
      ['Bus', '1 Shared Trunk', 'Low; backbone discontinuity disrupts all stations', 'Legacy coaxial & automotive CAN'],
      ['Tree', 'Links = n - 1', 'Hierarchical isolation across Core/Dist/Access tiers', 'Campus networks & FTTH PON'],
    ],
  });

  // ==========================================
  // PAGE 3: COMPUTER NETWORKING CONCEPTS
  // ==========================================
  if (includeNetworking) {
    doc.addPage();
    y = 26;
    y = addSectionHeading(doc, '02', 'Computer Networking Concepts', y);
    y = addBodyParagraph(
      doc,
      'Interoperable networking relies on standardized abstraction layers. The ISO/OSI 7-Layer Reference Model separates physical transmission from logical routing, reliable transport, and application semantics, while the practical TCP/IP (DoD) suite consolidates upper session/presentation behaviors into the Application layer.',
      y
    );

    y = addSubHeading(doc, '2.1 OSI 7-Layer Model & TCP/IP Encapsulation Matrix', y + 1);
    autoTable(doc, {
      startY: y,
      margin: { left: 16, right: 16 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8, textColor: SLATE, cellPadding: 2.3 },
      alternateRowStyles: { fillColor: LIGHT_BG },
      head: [['L#', 'OSI Layer', 'PDU', 'TCP/IP Tier', 'Key Protocols', 'Primary Hardware']],
      body: OSI_LAYERS.map((l) => [
        `L${l.number}`,
        l.name,
        l.pdu,
        l.tcpipLayer,
        l.protocols.slice(0, 4).join(', '),
        l.hardware,
      ]),
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;
    y = addSubHeading(doc, '2.2 IP Addressing (IPv4 vs. IPv6) & Security Posture', y);
    autoTable(doc, {
      startY: y,
      margin: { left: 16, right: 16 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.1, textColor: SLATE, cellPadding: 2.3 },
      alternateRowStyles: { fillColor: LIGHT_BG },
      head: [['Attribute', 'IPv4 (RFC 791)', 'IPv6 (RFC 8200)']],
      body: [
        ['Address Width', '32-bit (~4.29 billion addresses)', '128-bit (~3.4 × 10^38 addresses)'],
        ['Notation Format', 'Dotted decimal (e.g., 192.168.10.1/24)', 'Colon-hexadecimal (e.g., 2001:db8:85a3::1/64)'],
        ['Header Size', 'Variable 20–60 bytes (with options)', 'Fixed 40 bytes (streamlined forwarding)'],
        ['Configuration', 'DHCPv4 or static assignment', 'SLAAC (Stateless Auto) or DHCPv6'],
        ['NAT Dependency', 'Widespread due to address exhaustion', 'End-to-end global unicast without NAT'],
        ['Security Support', 'Optional IPsec add-on', 'Native IPsec support & SEND extensions'],
      ],
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;
    y = addSubHeading(doc, '2.3 Core Forwarding Devices & Perimeter Defense', y);
    autoTable(doc, {
      startY: y,
      margin: { left: 16, right: 16 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8, textColor: SLATE, cellPadding: 2.2 },
      alternateRowStyles: { fillColor: LIGHT_BG },
      head: [['Device', 'Layer', 'Forwarding Basis', 'Role in Architecture']],
      body: HARDWARE_ITEMS.map((h) => [h.name, h.osiLayer, h.forwardingBasis, h.primaryRole]),
    });
  }

  // ==========================================
  // PAGE 4: TELECOMMUNICATION TECHNOLOGIES
  // ==========================================
  if (includeTelecom) {
    doc.addPage();
    y = 26;
    y = addSectionHeading(doc, '03', 'Telecommunication Technologies', y);
    y = addBodyParagraph(
      doc,
      'Telecommunication systems encode voice, video, and binary data onto electromagnetic carriers transmitted over guided optical fibers, coaxial copper, or unguided radio spectrum. Fundamental channel limits are governed by the Shannon-Hartley theorem C = B · log2(1 + S/N), linking usable bandwidth (Hz) and signal-to-noise ratio (SNR) to theoretical bit rate capacity.',
      y
    );

    y = addSubHeading(doc, '3.1 Mobile Communication Evolution (2G through 5G NR)', y + 1);
    autoTable(doc, {
      startY: y,
      margin: { left: 16, right: 16 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8, textColor: SLATE, cellPadding: 2.4 },
      alternateRowStyles: { fillColor: LIGHT_BG },
      head: [['Gen', 'Architecture', 'Peak Download', 'Typical Latency', 'Access & Modulation']],
      body: MOBILE_GENERATIONS.map((m) => [
        m.gen,
        m.architecture,
        m.peakDownload,
        m.typicalLatency,
        m.modulationAccess,
      ]),
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;
    y = addSubHeading(doc, '3.2 Optical Fiber & Multiplexing Foundations', y);
    y = addBodyParagraph(
      doc,
      'Single-mode fiber (9 µm silica core, 1310/1550 nm wavelengths) guides coherent laser pulses via total internal reflection over 40–100 km spans without electrical regeneration. Dense Wavelength Division Multiplexing (DWDM) transmits 80+ independent optical channels simultaneously over a single strand, powering terrestrial and subsea internet backbones.',
      y
    );

    y = addSubHeading(doc, '3.3 Satellite Orbital Regimes & Propagation Delay', y + 1);
    autoTable(doc, {
      startY: y,
      margin: { left: 16, right: 16 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.1, textColor: SLATE, cellPadding: 2.4 },
      alternateRowStyles: { fillColor: LIGHT_BG },
      head: [['Orbit Tier', 'Altitude', 'One-Way Light Delay', 'Typical RTT', 'Primary Use Cases']],
      body: SATELLITE_ORBITS.map((o) => [
        o.name,
        `${o.altitudeKm.toLocaleString()} km`,
        `${o.oneWayPropagationMs} ms`,
        o.roundTripTypicalMs,
        o.applications,
      ]),
    });
  }

  // ==========================================
  // PAGES 5 & 6: NETWORK PERFORMANCE ANALYTICS & CHARTS
  // ==========================================
  if (includeAnalytics) {
    doc.addPage();
    y = 26;
    y = addSectionHeading(doc, '04', 'Network Performance Analytics (Simulated Telemetry)', y);
    y = addBodyParagraph(
      doc,
      `Notice: Metrics below represent a simulated engineering dataset modeled for ${profile.label} (${profile.location}) over the selected ${timeframe} observation window. Charts are rendered directly from the analytical telemetry dataset for engineering evaluation.`,
      y
    );

    // KPI Summary Table
    autoTable(doc, {
      startY: y,
      margin: { left: 16, right: 16 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.5, textColor: SLATE, cellPadding: 2.5 },
      alternateRowStyles: { fillColor: LIGHT_BG },
      head: [['Throughput (Down/Up)', 'Avg Latency / Jitter', 'Packet Loss', 'Bandwidth Util.', 'Availability SLA', 'Transferred']],
      body: [
        [
          `${profile.avgDownloadMbps.toLocaleString()} / ${profile.avgUploadMbps.toLocaleString()} Mbps`,
          `${profile.avgLatencyMs} ms / ${profile.jitterMs} ms`,
          `${profile.packetLossPct.toFixed(3)}%`,
          `${profile.utilizationPct}% of ${profile.linkCapacityGbps}G`,
          `${profile.availabilityPct.toFixed(3)}%`,
          `${profile.totalTransferredTB} TB`,
        ],
      ],
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8;

    // Render Chart 1: Inbound vs Outbound Traffic (Line)
    const trafficChartImg = renderOffscreenChart(920, 420, {
      type: 'line',
      data: {
        labels: series.labels,
        datasets: [
          {
            label: 'Inbound Traffic (Gbps)',
            data: series.inboundGbps,
            borderColor: '#0891b2',
            backgroundColor: 'rgba(8, 145, 178, 0.14)',
            fill: true,
            tension: 0.32,
            borderWidth: 3,
            pointRadius: 4,
          },
          {
            label: 'Outbound Traffic (Gbps)',
            data: series.outboundGbps,
            borderColor: '#0f172a',
            backgroundColor: 'rgba(15, 23, 42, 0.06)',
            fill: false,
            tension: 0.32,
            borderWidth: 2.5,
            borderDash: [6, 4],
            pointRadius: 3.5,
          },
        ],
      },
      options: {
        plugins: {
          title: { display: true, text: `Network Traffic Volume (${timeframe}) — Simulated Gbps`, color: '#0f172a', font: { size: 15, weight: 'bold' } },
          legend: { position: 'bottom', labels: { color: '#334155', font: { size: 12 } } },
        },
        scales: {
          x: { ticks: { color: '#475569' }, grid: { color: '#e2e8f0' } },
          y: { beginAtZero: true, ticks: { color: '#475569' }, grid: { color: '#e2e8f0' } },
        },
      },
    });

    // Render Chart 2: Regional Download vs Upload Speed (Bar)
    const speedChartImg = renderOffscreenChart(920, 420, {
      type: 'bar',
      data: {
        labels: profile.regionalSpeeds.map((r) => r.region),
        datasets: [
          {
            label: 'Download (Mbps)',
            data: profile.regionalSpeeds.map((r) => r.downloadMbps),
            backgroundColor: '#0891b2',
            borderRadius: 4,
          },
          {
            label: 'Upload (Mbps)',
            data: profile.regionalSpeeds.map((r) => r.uploadMbps),
            backgroundColor: '#1e293b',
            borderRadius: 4,
          },
        ],
      },
      options: {
        plugins: {
          title: { display: true, text: 'Regional Peering Download & Upload Throughput (Mbps)', color: '#0f172a', font: { size: 15, weight: 'bold' } },
          legend: { position: 'bottom', labels: { color: '#334155', font: { size: 12 } } },
        },
        scales: {
          x: { ticks: { color: '#475569' }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { color: '#475569' }, grid: { color: '#e2e8f0' } },
        },
      },
    });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...NAVY);
    doc.text('Figure 4.1 — Inbound & Outbound Throughput Trend', 16, y);
    if (trafficChartImg) {
      doc.addImage(trafficChartImg, 'PNG', 16, y + 2, 178, 76);
    }

    y += 84;
    doc.text('Figure 4.2 — Regional Peering Download vs. Upload Throughput', 16, y);
    if (speedChartImg) {
      doc.addImage(speedChartImg, 'PNG', 16, y + 2, 178, 76);
    }

    // Page 6: Protocol Pie Chart + Latency & Packet Loss Chart + Interface Table
    doc.addPage();
    y = 26;
    y = addSubHeading(doc, '4.3 Protocol Traffic Share & Latency / Packet Loss Telemetry', y);

    const protocolChartImg = renderOffscreenChart(520, 400, {
      type: 'doughnut',
      data: {
        labels: profile.protocolShare.map((p) => p.protocol.split(' ')[0] + ' (' + p.sharePct + '%)'),
        datasets: [
          {
            data: profile.protocolShare.map((p) => p.sharePct),
            backgroundColor: ['#0891b2', '#0f172a', '#0284c7', '#64748b', '#94a3b8'],
            borderWidth: 2,
            borderColor: '#ffffff',
          },
        ],
      },
      options: {
        plugins: {
          title: { display: true, text: 'Traffic Share by Protocol', color: '#0f172a', font: { size: 14, weight: 'bold' } },
          legend: { position: 'bottom', labels: { color: '#334155', font: { size: 11 } } },
        },
      },
    });

    const latencyChartImg = renderOffscreenChart(600, 400, {
      type: 'line',
      data: {
        labels: series.labels,
        datasets: [
          {
            label: 'RTT Latency (ms)',
            data: series.latencyMs,
            borderColor: '#0284c7',
            backgroundColor: 'rgba(2, 132, 199, 0.12)',
            fill: true,
            tension: 0.3,
            borderWidth: 2.5,
            yAxisID: 'y',
          },
          {
            label: 'Packet Loss (%)',
            data: series.packetLossPct,
            borderColor: '#d97706',
            backgroundColor: 'rgba(217, 119, 6, 0.1)',
            fill: false,
            tension: 0.3,
            borderWidth: 2.5,
            yAxisID: 'y1',
          },
        ],
      },
      options: {
        plugins: {
          title: { display: true, text: 'RTT Latency (ms) & Packet Loss (%)', color: '#0f172a', font: { size: 14, weight: 'bold' } },
          legend: { position: 'bottom', labels: { color: '#334155', font: { size: 11 } } },
        },
        scales: {
          x: { ticks: { color: '#475569' } },
          y: { type: 'linear', position: 'left', ticks: { color: '#0284c7' } },
          y1: { type: 'linear', position: 'right', grid: { drawOnChartArea: false }, ticks: { color: '#d97706' } },
        },
      },
    });

    if (protocolChartImg) {
      doc.addImage(protocolChartImg, 'PNG', 16, y + 2, 84, 65);
    }
    if (latencyChartImg) {
      doc.addImage(latencyChartImg, 'PNG', 104, y + 2, 90, 65);
    }

    y += 76;
    y = addSubHeading(doc, '4.4 Interface Health & Bandwidth Utilization Breakdown', y);
    autoTable(doc, {
      startY: y,
      margin: { left: 16, right: 16 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.2, textColor: SLATE, cellPadding: 2.4 },
      alternateRowStyles: { fillColor: LIGHT_BG },
      head: [['Interface', 'Role', 'Capacity', 'Utilization', 'Avg RTT', 'Packet Loss', 'State']],
      body: profile.interfaces.map((i) => [
        i.iface,
        i.role,
        i.capacity,
        `${i.utilizationPct}%`,
        `${i.rttMs} ms`,
        `${i.lossPct}%`,
        i.status,
      ]),
    });

    y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 9;
    y = addSubHeading(doc, '4.5 Protocol Data Volume Distribution', y);
    autoTable(doc, {
      startY: y,
      margin: { left: 16, right: 16 },
      headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
      bodyStyles: { fontSize: 8.2, textColor: SLATE, cellPadding: 2.3 },
      alternateRowStyles: { fillColor: LIGHT_BG },
      head: [['Protocol / Traffic Class', 'Share (%)', 'Simulated Volume (TB)']],
      body: profile.protocolShare.map((p) => [p.protocol, `${p.sharePct}%`, `${p.volumeTB} TB`]),
    });
  }

  // ==========================================
  // FINAL PAGE: KEY FINDINGS, CONCLUSION & REFERENCES
  // ==========================================
  doc.addPage();
  y = 26;
  y = addSectionHeading(doc, '05', 'Key Findings, Conclusion & References', y);

  const peakInbound = Math.max(...series.inboundGbps);
  const peakUtil = Math.max(...series.utilizationPct);
  const avgLoss = (series.packetLossPct.reduce((a, b) => a + b, 0) / series.packetLossPct.length).toFixed(4);
  const topProtocol = profile.protocolShare[0];

  y = addSubHeading(doc, '5.1 Key Findings & Observations', y);
  const findings = [
    `1. Peak Load & Headroom: Under the ${profile.label} simulated baseline, inbound throughput peaked at ${peakInbound.toFixed(1)} Gbps (${peakUtil.toFixed(1)}% of ${profile.linkCapacityGbps} Gbps provisioned capacity), leaving ${(100 - peakUtil).toFixed(1)}% burst headroom before queue saturation.`,
    `2. Latency & Packet Integrity: Average round-trip latency held at ${profile.avgLatencyMs} ms with ${profile.jitterMs} ms jitter and ${avgLoss}% mean packet loss, well inside real-time VoIP/URLLC tolerance thresholds (< 150 ms RTT, < 0.1% loss).`,
    `3. Application Traffic Mix: ${topProtocol.protocol} accounted for ${topProtocol.sharePct}% (${topProtocol.volumeTB} TB) of aggregate bandwidth consumption, highlighting the dominance of encrypted TLS 1.3 web and API workloads.`,
    `4. Resilient Architecture: Multi-homed fiber peering paired with automated failover rings maintained ${profile.availabilityPct.toFixed(3)}% modeled availability, demonstrating how Layer 3 BGP/OSPF path diversity minimizes single-link outages.`,
  ];

  findings.forEach((f) => {
    y = addBodyParagraph(doc, f, y);
  });

  y = addSubHeading(doc, '5.2 Engineering Conclusion', y + 2);
  y = addBodyParagraph(
    doc,
    'High-availability networks depend on tight alignment between physical-layer optical capacity, clean Layer 2/Layer 3 segmentation, modern cryptographic transport (TLS 1.3 and IPsec), and continuous telemetry visibility. Pairing 5G/optical access technologies with proactive bandwidth utilization and packet-loss monitoring ensures predictable Quality of Service (QoS) across enterprise and carrier infrastructures.',
    y
  );

  y = addSubHeading(doc, '5.3 Standards & Academic References', y + 2);
  autoTable(doc, {
    startY: y,
    margin: { left: 16, right: 16 },
    headStyles: { fillColor: NAVY, textColor: [255, 255, 255], fontSize: 8.3, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8.1, textColor: SLATE, cellPadding: 2.3 },
    alternateRowStyles: { fillColor: LIGHT_BG },
    head: [['Ref #', 'Standard / Publication', 'Scope']],
    body: [
      ['[1]', 'ISO/IEC 7498-1 — Open Systems Interconnection Basic Reference Model', '7-Layer Architecture & PDUs'],
      ['[2]', 'IETF RFC 791 & RFC 8200 — Internet Protocol (IPv4 & IPv6 Specifications)', 'Logical Addressing & Packet Forwarding'],
      ['[3]', 'IEEE 802.3 & IEEE 802.11ax/be Working Groups', 'Ethernet Optical/Copper & Wi-Fi 6E/7 PHY/MAC'],
      ['[4]', '3GPP Release 17 / 18 — 5G New Radio (NR) & Service-Based Core', 'mmWave, Beamforming & URLLC'],
      ['[5]', 'ITU-T G.652 & G.694.1 — Single-Mode Optical Fiber & DWDM Spectral Grids', 'Long-Haul Optical Transmission'],
      ['[6]', 'Kurose, J. F., & Ross, K. W. — Computer Networking: A Top-Down Approach', 'Protocol Stack & Congestion Control'],
      ['[7]', 'Tanenbaum, A. S., & Wetherall, D. J. — Computer Networks', 'Physical Media, Switching & Telemetry'],
    ],
  });

  // ==========================================
  // CONSISTENT HEADER & FOOTER WITH PAGE NUMBERS (Pages 2..N)
  // ==========================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 2; p <= totalPages; p++) {
    doc.setPage(p);
    // Header bar
    doc.setDrawColor(...BORDER);
    doc.setLineWidth(0.3);
    doc.line(16, 15, 194, 15);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...NAVY);
    doc.text('NETWORK & TELECOM ANALYTICS HUB', 16, 12);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(...MUTED);
    doc.text(`Node: ${profile.label}`, 194, 12, { align: 'right' });

    // Footer bar
    doc.line(16, 282, 194, 282);
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text('Simulated Telemetry & Engineering Reference Report', 16, 287);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...NAVY);
    doc.text(`Page ${p} of ${totalPages}`, 194, 287, { align: 'right' });
  }

  const fileSafeProfile = profile.id.replace(/[^a-z0-9-]/gi, '_');
  const filename = `Network_Telecom_Analytics_Report_${fileSafeProfile}.pdf`;
  doc.save(filename);
  return filename;
}
