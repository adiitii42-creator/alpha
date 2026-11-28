export type SectionId = 'overview' | 'networking' | 'telecom' | 'analytics' | 'resources' | 'about';

export interface OsiLayer {
  number: number;
  name: string;
  pdu: string;
  tcpipLayer: string;
  protocols: string[];
  hardware: string;
  functionSummary: string;
  headerFields: string;
  example: string;
}

export interface NetworkScope {
  acronym: string;
  fullName: string;
  typicalRange: string;
  ownership: string;
  technologies: string;
  latencyRange: string;
  useCase: string;
}

export interface TopologyInfo {
  id: 'star' | 'mesh' | 'ring' | 'bus' | 'tree';
  name: string;
  faultTolerance: string;
  cableComplexity: string;
  formula: string;
  pros: string;
  cons: string;
  realWorldUse: string;
}

export interface NetworkHardwareItem {
  name: string;
  osiLayer: string;
  forwardingBasis: string;
  primaryRole: string;
  exampleSpec: string;
}

export interface MobileGeneration {
  gen: string;
  era: string;
  architecture: string;
  peakDownload: string;
  typicalLatency: string;
  modulationAccess: string;
  keyMilestone: string;
}

export interface SatelliteOrbit {
  id: 'leo' | 'meo' | 'geo';
  name: string;
  altitudeKm: number;
  oneWayPropagationMs: number;
  roundTripTypicalMs: string;
  coverageFootprint: string;
  constellationSize: string;
  applications: string;
}

export interface AnalyticsProfile {
  id: 'core-fra' | 'edge-sin' | 'campus-sjc';
  label: string;
  location: string;
  linkCapacityGbps: number;
  avgDownloadMbps: number;
  avgUploadMbps: number;
  avgLatencyMs: number;
  jitterMs: number;
  packetLossPct: number;
  availabilityPct: number;
  utilizationPct: number;
  totalTransferredTB: number;
  timeframes: {
    '24h': TimeframeSeries;
    '7d': TimeframeSeries;
    '30d': TimeframeSeries;
  };
  regionalSpeeds: {
    region: string;
    downloadMbps: number;
    uploadMbps: number;
    pingMs: number;
  }[];
  protocolShare: {
    protocol: string;
    sharePct: number;
    volumeTB: number;
  }[];
  interfaces: {
    iface: string;
    role: string;
    capacity: string;
    utilizationPct: number;
    rttMs: number;
    lossPct: number;
    status: 'Nominal' | 'Elevated Load' | 'Maintenance';
  }[];
}

export interface TimeframeSeries {
  labels: string[];
  inboundGbps: number[];
  outboundGbps: number[];
  latencyMs: number[];
  packetLossPct: number[];
  utilizationPct: number[];
}

export interface SearchableTopic {
  id: string;
  title: string;
  category: 'Networking' | 'Telecom' | 'Analytics' | 'Resources';
  section: SectionId;
  subTab?: string;
  summary: string;
  keywords: string[];
}

export interface DownloadableResource {
  id: string;
  title: string;
  category: string;
  format: string;
  sizeLabel: string;
  description: string;
  filename: string;
  mimeType: string;
  generateContent: () => string;
}

export const OSI_LAYERS: OsiLayer[] = [
  {
    number: 7,
    name: 'Application',
    pdu: 'Data',
    tcpipLayer: 'Application',
    protocols: ['HTTP/3', 'DNS', 'SMTP', 'SNMP', 'SSH', 'BGP'],
    hardware: 'Application Gateways, Load Balancers (L7)',
    functionSummary: 'Provides direct network services and APIs to end-user applications and distributed software processes.',
    headerFields: 'Method, URI, Host, Content-Type, Authorization',
    example: 'Browser requesting https://analytics.example/metrics over TLS and HTTP/2.',
  },
  {
    number: 6,
    name: 'Presentation',
    pdu: 'Data',
    tcpipLayer: 'Application',
    protocols: ['TLS 1.3', 'ASCII / UTF-8', 'MIME', 'JPEG', 'X.509'],
    hardware: 'TLS Termination Proxies, Hardware Security Modules',
    functionSummary: 'Translates character encodings, performs lossless/lossy compression, and handles cryptographic encryption.',
    headerFields: 'TLS Record Type, Cipher Suite, Key Share Extensions',
    example: 'Negotiating AES-256-GCM session keys and compressing JSON payloads with Brotli.',
  },
  {
    number: 5,
    name: 'Session',
    pdu: 'Data',
    tcpipLayer: 'Application',
    protocols: ['NetBIOS', 'RPC', 'SIP', 'PPTP', 'SMB Sessions'],
    hardware: 'Session Border Controllers (SBC)',
    functionSummary: 'Establishes, checkpoints, synchronizes, and gracefully tears down logical dialogs between communicating hosts.',
    headerFields: 'Session ID, Call-ID, Dialog Tag, Checkpoint Sequence',
    example: 'Maintaining a SIP VoIP call state across RTP media streams.',
  },
  {
    number: 4,
    name: 'Transport',
    pdu: 'Segment / Datagram',
    tcpipLayer: 'Transport',
    protocols: ['TCP', 'UDP', 'QUIC', 'SCTP'],
    hardware: 'Stateful Firewalls, L4 Load Balancers',
    functionSummary: 'Delivers end-to-end process multiplexing via port numbers, congestion control, segmentation, and optional reliability.',
    headerFields: 'Src Port (16b), Dst Port (16b), Seq, Ack, Window, Checksum',
    example: 'TCP 3-way handshake (SYN, SYN-ACK, ACK) to port 443 with sliding window flow control.',
  },
  {
    number: 3,
    name: 'Network',
    pdu: 'Packet',
    tcpipLayer: 'Internet',
    protocols: ['IPv4', 'IPv6', 'ICMP', 'OSPF', 'IPsec'],
    hardware: 'Routers, Layer 3 Switches',
    functionSummary: 'Performs logical addressing, hierarchical subnetting, and multi-hop path selection across interconnected networks.',
    headerFields: 'Version, TTL/Hop Limit, Protocol, Src IP, Dst IP',
    example: 'Router consulting its OSPF routing table to forward a packet toward 203.0.113.0/24.',
  },
  {
    number: 2,
    name: 'Data Link',
    pdu: 'Frame',
    tcpipLayer: 'Network Access',
    protocols: ['Ethernet (802.3)', 'Wi-Fi (802.11)', 'ARP', 'VLAN (802.1Q)', 'PPP'],
    hardware: 'Managed Switches, Bridges, NICs, Access Points',
    functionSummary: 'Packages bits into frames for node-to-node delivery on a local link using MAC addressing and CRC error detection.',
    headerFields: 'Dst MAC (48b), Src MAC (48b), 802.1Q VLAN Tag, EtherType, FCS/CRC32',
    example: 'Switch learning source MAC addresses into its CAM table and forwarding frames out Port 12.',
  },
  {
    number: 1,
    name: 'Physical',
    pdu: 'Bits',
    tcpipLayer: 'Network Access',
    protocols: ['1000BASE-T', '10GBASE-SR', 'SONET/SDH', 'DSL', '802.11 PHY'],
    hardware: 'Repeaters, Optical Transceivers (SFP+), Cat6a Cabling, RF Antennas',
    functionSummary: 'Transmits raw binary bitstreams as electrical voltage pulses, infrared laser light, or modulated radio waves.',
    headerFields: 'Preamble, Start Frame Delimiter, Line Coding (PAM4 / NRZ)',
    example: '1550 nm single-mode laser pulses propagating down a 9 µm silica fiber core.',
  },
];

export const NETWORK_SCOPES: NetworkScope[] = [
  {
    acronym: 'PAN',
    fullName: 'Personal Area Network',
    typicalRange: '1 m – 10 m',
    ownership: 'Individual',
    technologies: 'Bluetooth 5.3, BLE, Zigbee, NFC, USB-C',
    latencyRange: '1 – 15 ms',
    useCase: 'Wearables, wireless peripherals, medical sensors, contactless payments.',
  },
  {
    acronym: 'LAN',
    fullName: 'Local Area Network',
    typicalRange: '10 m – 2 km',
    ownership: 'Private / Organization',
    technologies: 'Ethernet (1–100 Gbps), Wi-Fi 6E/7 (802.11ax/be), VLANs',
    latencyRange: '< 1 – 3 ms',
    useCase: 'Enterprise offices, data center racks, university campuses, smart homes.',
  },
  {
    acronym: 'MAN',
    fullName: 'Metropolitan Area Network',
    typicalRange: '5 km – 50 km',
    ownership: 'ISP / Municipal / Consortium',
    technologies: 'Metro Ethernet, DWDM Optical Rings, 5G Fixed Wireless',
    latencyRange: '2 – 10 ms',
    useCase: 'Interconnecting branch campuses, city traffic telemetry, regional IXPs.',
  },
  {
    acronym: 'WAN',
    fullName: 'Wide Area Network',
    typicalRange: '50 km – Global',
    ownership: 'Tier-1 Carriers / Cloud Backbones',
    technologies: 'MPLS, SD-WAN, Subsea Optical Fiber, BGP, LEO/GEO Satellites',
    latencyRange: '15 – 600 ms',
    useCase: 'Global internet backbone, multi-region cloud replication, international enterprise links.',
  },
];

export const TOPOLOGIES: TopologyInfo[] = [
  {
    id: 'star',
    name: 'Star Topology',
    faultTolerance: 'Moderate (edge leaf resilient; central switch is single point of failure without stacking)',
    cableComplexity: 'O(n) — n links for n nodes',
    formula: 'Links = n',
    pros: 'Simple fault isolation, easy node addition, deterministic switching latency.',
    cons: 'Central hub/switch failure isolates all connected endpoints.',
    realWorldUse: 'Modern office access switches and home Wi-Fi routers.',
  },
  {
    id: 'mesh',
    name: 'Full Mesh Topology',
    faultTolerance: 'Very High (survives multiple simultaneous link failures via alternate paths)',
    cableComplexity: 'O(n²) — n(n-1)/2 links',
    formula: 'Links = n(n - 1) / 2',
    pros: 'Maximum redundancy, zero single point of failure, optimal path diversity.',
    cons: 'High cabling/port cost and routing table state overhead at large scale.',
    realWorldUse: 'Core data center spines, BGP carrier backbones, wireless mesh backhaul.',
  },
  {
    id: 'ring',
    name: 'Ring Topology',
    faultTolerance: 'High with dual counter-rotating rings (SONET/SDH); Low on single ring',
    cableComplexity: 'O(n) — n links',
    formula: 'Links = n',
    pros: 'Predictable deterministic access, no packet collisions in token/optical ring systems.',
    cons: 'Unidirectional ring breaks if one link cuts unless dual-ring protection switching exists.',
    realWorldUse: 'Metropolitan SONET/SDH optical fiber rings and resilient industrial Ethernet (MRP).',
  },
  {
    id: 'bus',
    name: 'Bus Topology',
    faultTolerance: 'Low (backbone cut disrupts entire collision/broadcast domain)',
    cableComplexity: 'O(1) shared trunk + short drops',
    formula: '1 Shared Trunk',
    pros: 'Minimal cable length and low upfront hardware cost for short linear runs.',
    cons: 'Shared bandwidth contention, difficult troubleshooting, terminator sensitivity.',
    realWorldUse: 'Legacy 10BASE2 Ethernet, automotive CAN bus, industrial fieldbus.',
  },
  {
    id: 'tree',
    name: 'Tree (Hierarchical) Topology',
    faultTolerance: 'Moderate-High (isolated branch faults; core redundancy via dual aggregation)',
    cableComplexity: 'O(n) — n - 1 links',
    formula: 'Links = n - 1',
    pros: 'Scales cleanly across Core, Distribution, and Access tiers; supports VLAN segmentation.',
    cons: 'Upper-tier root congestion if oversubscription ratios are poorly engineered.',
    realWorldUse: 'Enterprise campus networks and ISP FTTH PON optical splitters.',
  },
];

export const HARDWARE_ITEMS: NetworkHardwareItem[] = [
  {
    name: 'Core / Edge Router',
    osiLayer: 'Layer 3 (Network)',
    forwardingBasis: 'Destination IP & Routing Table (BGP / OSPF)',
    primaryRole: 'Connects distinct IP subnets and autonomous systems; enforces path policies and NAT.',
    exampleSpec: '400GbE QSFP-DD uplinks, multi-million FIB routes, hardware-assisted ACLs.',
  },
  {
    name: 'Managed Layer 2 / L3 Switch',
    osiLayer: 'Layer 2 (Data Link) / L3',
    forwardingBasis: 'MAC Address (CAM Table) & VLAN 802.1Q Tags',
    primaryRole: 'High-speed wire-rate frame switching within LANs, PoE delivery, and inter-VLAN routing.',
    exampleSpec: '48× 10GBASE-T + 6× 100GbE SFP28, 1.76 Tbps non-blocking fabric.',
  },
  {
    name: 'Modem / Optical ONT',
    osiLayer: 'Layer 1–2 (Physical / Link)',
    forwardingBasis: 'Signal Modulation / Demodulation (QAM, OFDM, Optical PON)',
    primaryRole: 'Converts ISP physical line signals (coax DOCSIS, VDSL2, fiber GPON) into Ethernet frames.',
    exampleSpec: 'XGS-PON 10 Gbps symmetrical optical line termination.',
  },
  {
    name: 'Next-Generation Firewall (NGFW)',
    osiLayer: 'Layers 3–7 (Stateful + DPI)',
    forwardingBasis: '5-Tuple State, Application Signatures, TLS Inspection',
    primaryRole: 'Enforces Zero-Trust segmentation, IPS intrusion prevention, and DDoS rate limiting.',
    exampleSpec: '20 Gbps threat-inspection throughput, hardware IPSec VPN offload.',
  },
];

export const MOBILE_GENERATIONS: MobileGeneration[] = [
  {
    gen: '2G',
    era: '1991 – Early 2000s',
    architecture: 'GSM / GPRS / EDGE (Circuit Voice + Basic Packet)',
    peakDownload: '0.38 Mbps (EDGE)',
    typicalLatency: '300 – 800 ms',
    modulationAccess: 'TDMA / FDMA · GMSK & 8-PSK',
    keyMilestone: 'Digitized cellular voice, SMS messaging, and SIM subscriber identity.',
  },
  {
    gen: '3G',
    era: '2001 – 2010',
    architecture: 'UMTS / HSPA+ (W-CDMA)',
    peakDownload: '42 Mbps (HSPA+)',
    typicalLatency: '100 – 250 ms',
    modulationAccess: 'CDMA · QPSK / 16-QAM / 64-QAM',
    keyMilestone: 'Enabled mobile web browsing, video calls, and smartphone ecosystems.',
  },
  {
    gen: '4G',
    era: '2009 – Present',
    architecture: 'LTE / LTE-Advanced (All-IP EPC Core)',
    peakDownload: '1 Gbps (Cat 16+)',
    typicalLatency: '25 – 50 ms',
    modulationAccess: 'OFDMA / SC-FDMA · MIMO · up to 256-QAM',
    keyMilestone: 'All-IP packet switching, VoLTE HD voice, HD video streaming.',
  },
  {
    gen: '5G',
    era: '2019 – Present',
    architecture: '5G NR (Service-Based Cloud Core + Network Slicing)',
    peakDownload: '10 – 20 Gbps (mmWave)',
    typicalLatency: '1 – 10 ms (URLLC)',
    modulationAccess: 'CP-OFDM · Massive MIMO & Beamforming · Sub-6 & mmWave',
    keyMilestone: 'Ultra-reliable low-latency industrial control, massive IoT density, eMBB.',
  },
];

export const SATELLITE_ORBITS: SatelliteOrbit[] = [
  {
    id: 'leo',
    name: 'Low Earth Orbit (LEO)',
    altitudeKm: 550,
    oneWayPropagationMs: 1.83,
    roundTripTypicalMs: '25 – 45 ms',
    coverageFootprint: 'Narrow spot beams (~1,000 km diameter); requires fast handover',
    constellationSize: 'Hundreds to thousands of satellites (mesh ISL)',
    applications: 'Broadband internet, maritime/aviation backhaul, Earth observation.',
  },
  {
    id: 'meo',
    name: 'Medium Earth Orbit (MEO)',
    altitudeKm: 20200,
    oneWayPropagationMs: 67.38,
    roundTripTypicalMs: '130 – 160 ms',
    coverageFootprint: 'Regional continental coverage per satellite',
    constellationSize: '8 – 32 satellites per constellation',
    applications: 'GNSS navigation (GPS/Galileo), enterprise trunking, offshore oil & gas.',
  },
  {
    id: 'geo',
    name: 'Geostationary Orbit (GEO)',
    altitudeKm: 35786,
    oneWayPropagationMs: 119.37,
    roundTripTypicalMs: '520 – 620 ms',
    coverageFootprint: 'Fixed ~1/3 of Earth surface (3 satellites for near-global coverage)',
    constellationSize: '1 – 4 satellites for global broadcast',
    applications: 'Direct-to-home TV broadcast, weather telemetry, disaster-recovery backup.',
  },
];

export const ANALYTICS_PROFILES: AnalyticsProfile[] = [
  {
    id: 'core-fra',
    label: 'Core Backbone · Frankfurt (DE-CIX)',
    location: 'Frankfurt am Main, Germany',
    linkCapacityGbps: 40,
    avgDownloadMbps: 9420,
    avgUploadMbps: 8810,
    avgLatencyMs: 11.4,
    jitterMs: 1.2,
    packetLossPct: 0.018,
    availabilityPct: 99.994,
    utilizationPct: 62.4,
    totalTransferredTB: 148.6,
    timeframes: {
      '24h': {
        labels: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
        inboundGbps: [11.2, 9.4, 12.8, 22.4, 26.8, 28.5, 31.2, 24.6],
        outboundGbps: [9.8, 8.1, 10.9, 19.6, 23.4, 25.1, 27.4, 21.3],
        latencyMs: [9.8, 9.5, 10.2, 11.8, 12.4, 12.9, 13.4, 11.2],
        packetLossPct: [0.01, 0.008, 0.012, 0.02, 0.024, 0.022, 0.029, 0.017],
        utilizationPct: [28, 23.5, 32, 56, 67, 71.2, 78, 61.5],
      },
      '7d': {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        inboundGbps: [24.2, 26.5, 25.9, 27.8, 26.1, 19.4, 18.2],
        outboundGbps: [21.0, 23.1, 22.4, 24.0, 22.8, 16.5, 15.1],
        latencyMs: [11.1, 11.6, 11.3, 12.1, 11.8, 10.4, 10.1],
        packetLossPct: [0.015, 0.019, 0.016, 0.024, 0.021, 0.012, 0.011],
        utilizationPct: [60.5, 66.2, 64.8, 69.5, 65.3, 48.5, 45.5],
      },
      '30d': {
        labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
        inboundGbps: [23.8, 25.4, 26.9, 24.9],
        outboundGbps: [20.4, 22.1, 23.5, 21.8],
        latencyMs: [11.0, 11.5, 12.0, 11.1],
        packetLossPct: [0.016, 0.018, 0.021, 0.017],
        utilizationPct: [59.5, 63.5, 67.2, 62.2],
      },
    },
    regionalSpeeds: [
      { region: 'London LINX', downloadMbps: 9640, uploadMbps: 9280, pingMs: 12.1 },
      { region: 'Amsterdam AMS-IX', downloadMbps: 9810, uploadMbps: 9520, pingMs: 7.4 },
      { region: 'Paris Equinix', downloadMbps: 9120, uploadMbps: 8640, pingMs: 9.8 },
      { region: 'New York Ashburn', downloadMbps: 6840, uploadMbps: 6120, pingMs: 74.2 },
      { region: 'Singapore SGIX', downloadMbps: 4920, uploadMbps: 4410, pingMs: 152.6 },
    ],
    protocolShare: [
      { protocol: 'HTTPS / TLS 1.3 Web & API', sharePct: 42, volumeTB: 62.4 },
      { protocol: 'Cloud Replication & Object Sync', sharePct: 24, volumeTB: 35.7 },
      { protocol: 'Adaptive Video Streaming (QUIC)', sharePct: 18, volumeTB: 26.7 },
      { protocol: 'VoIP / WebRTC Real-Time Media', sharePct: 9, volumeTB: 13.4 },
      { protocol: 'DNS, BGP & Control Plane', sharePct: 7, volumeTB: 10.4 },
    ],
    interfaces: [
      { iface: 'et-0/0/0 · DE-CIX Trunk A', role: 'Primary Peering', capacity: '40 GbE', utilizationPct: 68.2, rttMs: 3.1, lossPct: 0.008, status: 'Nominal' },
      { iface: 'et-0/0/1 · Tier-1 Transit B', role: 'Global Transit', capacity: '40 GbE', utilizationPct: 54.6, rttMs: 11.4, lossPct: 0.014, status: 'Nominal' },
      { iface: 'xe-0/1/0 · Cloud Direct', role: 'Private Interconnect', capacity: '25 GbE', utilizationPct: 81.4, rttMs: 6.8, lossPct: 0.027, status: 'Elevated Load' },
      { iface: 'xe-0/1/1 · Redundant Backup', role: 'Failover Ring', capacity: '25 GbE', utilizationPct: 14.2, rttMs: 14.9, lossPct: 0.004, status: 'Nominal' },
    ],
  },
  {
    id: 'edge-sin',
    label: 'Edge POP · Singapore (SGIX)',
    location: 'Jurong West, Singapore',
    linkCapacityGbps: 25,
    avgDownloadMbps: 7850,
    avgUploadMbps: 7190,
    avgLatencyMs: 18.6,
    jitterMs: 2.1,
    packetLossPct: 0.032,
    availabilityPct: 99.982,
    utilizationPct: 71.8,
    totalTransferredTB: 112.4,
    timeframes: {
      '24h': {
        labels: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
        inboundGbps: [8.4, 7.2, 10.1, 16.4, 19.2, 20.8, 21.9, 17.6],
        outboundGbps: [7.1, 6.4, 8.8, 14.2, 17.5, 18.4, 19.3, 15.1],
        latencyMs: [16.2, 15.8, 16.9, 18.4, 19.8, 20.4, 21.2, 18.9],
        packetLossPct: [0.02, 0.018, 0.024, 0.031, 0.038, 0.041, 0.045, 0.029],
        utilizationPct: [33.6, 28.8, 40.4, 65.6, 76.8, 83.2, 87.6, 70.4],
      },
      '7d': {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        inboundGbps: [17.4, 18.9, 19.3, 20.1, 18.6, 15.2, 14.4],
        outboundGbps: [15.1, 16.4, 16.8, 17.5, 16.2, 13.1, 12.3],
        latencyMs: [18.1, 18.7, 19.0, 19.6, 18.5, 17.2, 16.8],
        packetLossPct: [0.029, 0.032, 0.035, 0.039, 0.031, 0.024, 0.022],
        utilizationPct: [69.6, 75.6, 77.2, 80.4, 74.4, 60.8, 57.6],
      },
      '30d': {
        labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
        inboundGbps: [16.9, 18.2, 19.1, 17.8],
        outboundGbps: [14.7, 15.8, 16.6, 15.4],
        latencyMs: [17.9, 18.5, 19.2, 18.6],
        packetLossPct: [0.028, 0.031, 0.036, 0.032],
        utilizationPct: [67.6, 72.8, 76.4, 71.2],
      },
    },
    regionalSpeeds: [
      { region: 'Tokyo JPIX', downloadMbps: 7920, uploadMbps: 7340, pingMs: 68.4 },
      { region: 'Sydney IX', downloadMbps: 6780, uploadMbps: 6150, pingMs: 91.2 },
      { region: 'Mumbai NIXI', downloadMbps: 7120, uploadMbps: 6490, pingMs: 56.8 },
      { region: 'Hong Kong HKIX', downloadMbps: 8420, uploadMbps: 7910, pingMs: 34.5 },
      { region: 'Frankfurt DE-CIX', downloadMbps: 4880, uploadMbps: 4320, pingMs: 152.6 },
    ],
    protocolShare: [
      { protocol: 'HTTPS / TLS 1.3 Web & API', sharePct: 39, volumeTB: 43.8 },
      { protocol: 'Adaptive Video Streaming (QUIC)', sharePct: 27, volumeTB: 30.3 },
      { protocol: 'Cloud Replication & Object Sync', sharePct: 17, volumeTB: 19.1 },
      { protocol: 'VoIP / WebRTC Real-Time Media', sharePct: 11, volumeTB: 12.4 },
      { protocol: 'DNS, BGP & Control Plane', sharePct: 6, volumeTB: 6.8 },
    ],
    interfaces: [
      { iface: 'xe-0/0/0 · Subsea SJC', role: 'East Asia Trunk', capacity: '25 GbE', utilizationPct: 79.4, rttMs: 34.5, lossPct: 0.034, status: 'Elevated Load' },
      { iface: 'xe-0/0/1 · SGIX Local', role: 'Regional Peering', capacity: '25 GbE', utilizationPct: 64.1, rttMs: 2.8, lossPct: 0.011, status: 'Nominal' },
      { iface: 'ge-0/2/0 · 5G MEC Backhaul', role: 'Mobile Edge', capacity: '10 GbE', utilizationPct: 72.0, rttMs: 8.4, lossPct: 0.028, status: 'Nominal' },
      { iface: 'ge-0/2/1 · LEO Sat Gateway', role: 'Resilient Uplink', capacity: '10 GbE', utilizationPct: 21.5, rttMs: 38.2, lossPct: 0.049, status: 'Nominal' },
    ],
  },
  {
    id: 'campus-sjc',
    label: 'Enterprise Campus · San Jose',
    location: 'San Jose, California, USA',
    linkCapacityGbps: 10,
    avgDownloadMbps: 4860,
    avgUploadMbps: 4520,
    avgLatencyMs: 6.2,
    jitterMs: 0.7,
    packetLossPct: 0.009,
    availabilityPct: 99.997,
    utilizationPct: 48.6,
    totalTransferredTB: 64.2,
    timeframes: {
      '24h': {
        labels: ['00:00', '03:00', '06:00', '09:00', '12:00', '15:00', '18:00', '21:00'],
        inboundGbps: [1.4, 1.1, 2.2, 5.8, 6.7, 6.4, 4.1, 2.3],
        outboundGbps: [1.2, 0.9, 1.9, 5.1, 5.9, 5.6, 3.5, 1.9],
        latencyMs: [4.8, 4.7, 5.1, 6.5, 7.1, 6.9, 5.8, 5.2],
        packetLossPct: [0.004, 0.003, 0.006, 0.011, 0.014, 0.012, 0.008, 0.005],
        utilizationPct: [14, 11, 22, 58, 67, 64, 41, 23],
      },
      '7d': {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        inboundGbps: [5.4, 5.9, 6.1, 5.8, 5.1, 1.8, 1.5],
        outboundGbps: [4.8, 5.2, 5.4, 5.0, 4.5, 1.5, 1.2],
        latencyMs: [6.4, 6.7, 6.8, 6.5, 6.1, 4.9, 4.7],
        packetLossPct: [0.009, 0.011, 0.012, 0.010, 0.008, 0.004, 0.003],
        utilizationPct: [54, 59, 61, 58, 51, 18, 15],
      },
      '30d': {
        labels: ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'],
        inboundGbps: [4.6, 5.1, 4.9, 4.8],
        outboundGbps: [4.1, 4.5, 4.3, 4.2],
        latencyMs: [6.0, 6.4, 6.2, 6.1],
        packetLossPct: [0.008, 0.010, 0.009, 0.008],
        utilizationPct: [46, 51, 49, 48],
      },
    },
    regionalSpeeds: [
      { region: 'Palo Alto PAIX', downloadMbps: 9410, uploadMbps: 9180, pingMs: 2.1 },
      { region: 'Los Angeles Core', downloadMbps: 8120, uploadMbps: 7840, pingMs: 9.4 },
      { region: 'Seattle SIX', downloadMbps: 7490, uploadMbps: 7020, pingMs: 18.7 },
      { region: 'Chicago Equinix', downloadMbps: 5840, uploadMbps: 5410, pingMs: 44.2 },
      { region: 'Ashburn US-East', downloadMbps: 4910, uploadMbps: 4520, pingMs: 63.8 },
    ],
    protocolShare: [
      { protocol: 'HTTPS / TLS 1.3 Web & API', sharePct: 46, volumeTB: 29.5 },
      { protocol: 'VoIP / WebRTC Real-Time Media', sharePct: 21, volumeTB: 13.5 },
      { protocol: 'Cloud Replication & Object Sync', sharePct: 19, volumeTB: 12.2 },
      { protocol: 'Adaptive Video Streaming (QUIC)', sharePct: 9, volumeTB: 5.8 },
      { protocol: 'DNS, BGP & Control Plane', sharePct: 5, volumeTB: 3.2 },
    ],
    interfaces: [
      { iface: 'te-1/0/1 · Campus Spine A', role: 'Primary Fiber ISP', capacity: '10 GbE', utilizationPct: 51.2, rttMs: 2.4, lossPct: 0.006, status: 'Nominal' },
      { iface: 'te-1/0/2 · Campus Spine B', role: 'SD-WAN Secondary', capacity: '10 GbE', utilizationPct: 42.8, rttMs: 6.2, lossPct: 0.009, status: 'Nominal' },
      { iface: 'gi-1/0/24 · Wi-Fi 7 Controller', role: 'Campus WLAN', capacity: '10 GbE', utilizationPct: 38.5, rttMs: 1.8, lossPct: 0.011, status: 'Nominal' },
      { iface: 'gi-1/0/48 · Lab DMZ Firewall', role: 'Isolated Research', capacity: '1 GbE', utilizationPct: 29.0, rttMs: 3.1, lossPct: 0.002, status: 'Nominal' },
    ],
  },
];

export const SEARCHABLE_TOPICS: SearchableTopic[] = [
  { id: 'net-intro', title: 'Introduction to Computer Networks', category: 'Networking', section: 'networking', subTab: 'fundamentals', summary: 'Packet switching, nodes, links, throughput vs goodput, and protocol stacks.', keywords: ['packet', 'switching', 'throughput', 'nodes', 'links'] },
  { id: 'net-scopes', title: 'LAN, WAN, MAN & PAN Scopes', category: 'Networking', section: 'networking', subTab: 'fundamentals', summary: 'Geographical reach, ownership, latency, and media across PAN, LAN, MAN, WAN.', keywords: ['lan', 'wan', 'man', 'pan', 'bluetooth', 'metro'] },
  { id: 'net-topologies', title: 'Network Topologies & Fault Simulator', category: 'Networking', section: 'networking', subTab: 'topologies', summary: 'Interactive Star, Mesh, Ring, Bus, and Tree topology link failure explorer.', keywords: ['star', 'mesh', 'ring', 'bus', 'tree', 'topology'] },
  { id: 'net-osi', title: 'OSI 7-Layer & TCP/IP Model', category: 'Networking', section: 'networking', subTab: 'osi', summary: 'Interactive encapsulation stack from Physical bits up to Application protocols.', keywords: ['osi', 'tcp', 'ip', 'layers', 'pdu', 'frame', 'packet', 'segment'] },
  { id: 'net-ip', title: 'IPv4 & IPv6 Addressing + Subnet Calculator', category: 'Networking', section: 'networking', subTab: 'addressing', summary: 'CIDR subnet mask calculator, network/broadcast addresses, and IPv6 hex structure.', keywords: ['ipv4', 'ipv6', 'cidr', 'subnet', 'nat', 'slaac'] },
  { id: 'net-hw', title: 'Routers, Switches, Modems & Firewalls', category: 'Networking', section: 'networking', subTab: 'hardware', summary: 'Core forwarding hardware, CAM tables, routing tables, NGFW deep inspection.', keywords: ['router', 'switch', 'modem', 'firewall', 'ont', 'sfp'] },
  { id: 'net-sec', title: 'Network Security, Wired & Wireless Media', category: 'Networking', section: 'networking', subTab: 'security', summary: 'TLS 1.3, Zero-Trust, IPSec, Cat6a/Cat8 copper, single-mode fiber, and Wi-Fi 7.', keywords: ['security', 'tls', 'vpn', 'wifi', 'fiber', 'wpa3', 'zero trust'] },
  { id: 'tel-intro', title: 'Telecommunication & Signal Modulation', category: 'Telecom', section: 'telecom', subTab: 'signals', summary: 'Analog vs Digital waveforms (AM, FM, ASK, FSK, PSK) and Shannon capacity.', keywords: ['analog', 'digital', 'modulation', 'am', 'fm', 'psk', 'shannon', 'nyquist'] },
  { id: 'tel-fiber', title: 'Optical Fiber & Duplexing Systems', category: 'Telecom', section: 'telecom', subTab: 'fiber', summary: 'Total internal reflection, SMF vs MMF, DWDM, WDM, TDM, FDM, and simplex/duplex.', keywords: ['fiber', 'optical', 'dwdm', 'laser', 'tdm', 'fdm', 'duplex'] },
  { id: 'tel-mobile', title: 'Mobile Generations: 2G, 3G, 4G LTE & 5G NR', category: 'Telecom', section: 'telecom', subTab: 'mobile', summary: 'Evolution from GSM voice to 5G mmWave beamforming and URLLC slicing.', keywords: ['2g', '3g', '4g', '5g', 'lte', 'mmwave', 'beamforming', 'cellular'] },
  { id: 'tel-sat', title: 'Satellite Orbits (LEO, MEO, GEO) & Internet BGP', category: 'Telecom', section: 'telecom', subTab: 'satellite', summary: 'Orbital propagation delay calculator, satellite links, BGP ASNs, and IXPs.', keywords: ['satellite', 'leo', 'meo', 'geo', 'bgp', 'ixp', 'internet', 'wireless'] },
  { id: 'ana-dash', title: 'Simulated Network Analytics Dashboard', category: 'Analytics', section: 'analytics', summary: 'Traffic Gbps, Download/Upload speed, Latency, Packet Loss, Uptime & Protocol share.', keywords: ['analytics', 'traffic', 'bandwidth', 'latency', 'ping', 'packet loss', 'charts'] },
  { id: 'res-pdf', title: 'A4 Engineering PDF Report & Study Sheets', category: 'Resources', section: 'resources', summary: 'Generate multi-page A4 PDF report and download networking cheat sheets.', keywords: ['pdf', 'report', 'download', 'cheat sheet', 'resources', 'references'] },
];

export const DOWNLOADABLE_RESOURCES: DownloadableResource[] = [
  {
    id: 'osi-cheatsheet',
    title: 'OSI 7-Layer & TCP/IP Encapsulation Reference',
    category: 'Computer Networking',
    format: 'Markdown (.md)',
    sizeLabel: '4.2 KB',
    description: 'Complete protocol, PDU, hardware, and header breakdown for Layers 1 through 7.',
    filename: 'OSI_TCPIP_Reference_Sheet.md',
    mimeType: 'text/markdown;charset=utf-8',
    generateContent: () => [
      '# OSI 7-Layer & TCP/IP Protocol Reference',
      'Source: Network & Telecom Analytics Hub',
      '',
      '| Layer | Name | PDU | TCP/IP Mapping | Key Protocols | Hardware |',
      '|---|---|---|---|---|---|',
      ...OSI_LAYERS.map(
        (l) => `| ${l.number} | ${l.name} | ${l.pdu} | ${l.tcpipLayer} | ${l.protocols.join(', ')} | ${l.hardware} |`
      ),
      '',
      '## Key Encapsulation Flow',
      'Application Data -> L4 Segment (Ports) -> L3 Packet (IPs) -> L2 Frame (MACs + CRC) -> L1 Bits (Electrical/Optical/RF)',
    ].join('\n'),
  },
  {
    id: 'subnet-cidr-guide',
    title: 'IPv4 CIDR Subnetting & IPv6 Addressing Guide',
    category: 'IP Addressing',
    format: 'Text (.txt)',
    sizeLabel: '3.1 KB',
    description: 'Quick-lookup CIDR prefix table (/8 to /32), usable host formulas, and IPv6 prefix allocations.',
    filename: 'IPv4_CIDR_IPv6_Guide.txt',
    mimeType: 'text/plain;charset=utf-8',
    generateContent: () => [
      'IPv4 CIDR SUBNETTING & IPv6 ADDRESSING QUICK REFERENCE',
      '======================================================',
      '',
      'Prefix | Subnet Mask       | Total IPs | Usable Hosts | Typical Role',
      '-------+-------------------+-----------+--------------+-------------------------',
      '/30    | 255.255.255.252   | 4         | 2            | Point-to-Point Router Link',
      '/29    | 255.255.255.248   | 8         | 6            | Small DMZ / Transit Block',
      '/28    | 255.255.255.240   | 16        | 14           | Branch Subnet',
      '/26    | 255.255.255.192   | 64        | 62           | Department VLAN',
      '/24    | 255.255.255.0     | 256       | 254          | Standard Campus LAN',
      '/22    | 255.255.252.0     | 1024      | 1022         | Large Wi-Fi Pool',
      '/16    | 255.255.0.0       | 65536     | 65534        | Enterprise Private Block',
      '',
      'IPv6 STRUCTURE (128-bit Hexadecimal):',
      '- Global Unicast: 2000::/3 (Routable Internet)',
      '- Unique Local (ULA): fc00::/7 (Private Internal)',
      '- Link-Local: fe80::/10 (Single L2 Broadcast Domain / SLAAC)',
      '- Standard LAN Subnet: /64 (64-bit Network Prefix + 64-bit Interface ID)',
    ].join('\n'),
  },
  {
    id: 'telecom-formulas',
    title: 'Telecom Capacity, Mobile 2G-5G & Satellite Orbit Matrix',
    category: 'Telecommunications',
    format: 'Markdown (.md)',
    sizeLabel: '3.8 KB',
    description: 'Shannon-Hartley capacity equation, 2G–5G metrics, and LEO/MEO/GEO propagation latency table.',
    filename: 'Telecom_Systems_Matrix.md',
    mimeType: 'text/markdown;charset=utf-8',
    generateContent: () => [
      '# Telecommunication Systems Reference Matrix',
      '',
      '## 1. Fundamental Channel Formulas',
      '- **Nyquist Maximum Bit Rate (Noiseless)**: `C = 2 * B * log2(M)` bps',
      '- **Shannon-Hartley Theorem (Noisy)**: `C = B * log2(1 + SNR_linear)` bps',
      '- **Free-Space Speed of Light Delay**: `t = distance / 299,792.458 km/ms`',
      '',
      '## 2. Mobile Generations Comparison',
      '| Gen | Peak Download | Typical Latency | Access & Modulation |',
      '|---|---|---|---|',
      ...MOBILE_GENERATIONS.map((m) => `| ${m.gen} | ${m.peakDownload} | ${m.typicalLatency} | ${m.modulationAccess} |`),
      '',
      '## 3. Satellite Orbits',
      '| Orbit | Altitude | One-Way Light Delay | Typical RTT |',
      '|---|---|---|---|',
      ...SATELLITE_ORBITS.map((s) => `| ${s.name} | ${s.altitudeKm} km | ${s.oneWayPropagationMs} ms | ${s.roundTripTypicalMs} |`),
    ].join('\n'),
  },
  {
    id: 'simulated-telemetry-json',
    title: 'Simulated Network Telemetry Snapshot Dataset',
    category: 'Analytics Dataset',
    format: 'JSON (.json)',
    sizeLabel: '6.4 KB',
    description: 'Structured JSON export of the simulated multi-region network telemetry profiles.',
    filename: 'Simulated_Network_Telemetry.json',
    mimeType: 'application/json;charset=utf-8',
    generateContent: () =>
      JSON.stringify(
        {
          datasetNotice: 'SIMULATED TELEMETRY DATASET FOR EDUCATIONAL & ANALYTICAL MODELING',
          exportedAt: new Date().toISOString(),
          profiles: ANALYTICS_PROFILES,
        },
        null,
        2
      ),
  },
];
