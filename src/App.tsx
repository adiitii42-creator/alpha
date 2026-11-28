import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { AnalyticsSection } from './components/AnalyticsSection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { NetworkingSection, NetworkingTab } from './components/NetworkingSection';
import { ResourcesAndAboutSection } from './components/ResourcesAndAboutSection';
import { TelecomSection, TelecomTab } from './components/TelecomSection';
import { AnalyticsProfile, SectionId } from './data/platformData';
import { generatePdfReport, PdfReportOptions } from './utils/pdfGenerator';

export default function App() {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    const saved = window.localStorage.getItem('ntah_theme');
    return saved ? saved === 'dark' : true;
  });

  const [activeSection, setActiveSection] = useState<SectionId>('overview');
  const [networkingTab, setNetworkingTab] = useState<NetworkingTab>('fundamentals');
  const [telecomTab, setTelecomTab] = useState<TelecomTab>('signals');
  const [selectedProfileId, setSelectedProfileId] = useState<AnalyticsProfile['id']>('core-fra');
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d'>('24h');
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [lastGeneratedFilename, setLastGeneratedFilename] = useState<string | null>(null);
  const [pdfToast, setPdfToast] = useState<string | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (isDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    window.localStorage.setItem('ntah_theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const handleNavigate = (section: SectionId, subTab?: string) => {
    setActiveSection(section);
    if (section === 'networking' && subTab) {
      setNetworkingTab(subTab as NetworkingTab);
    }
    if (section === 'telecom' && subTab) {
      setTelecomTab(subTab as TelecomTab);
    }
    const targetEl = document.getElementById(section);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleGeneratePdf = async (customOptions?: PdfReportOptions) => {
    if (isGeneratingPdf) return;
    setIsGeneratingPdf(true);
    try {
      const filename = await generatePdfReport(
        customOptions ?? {
          profileId: selectedProfileId,
          timeframe,
          includeNetworking: true,
          includeTelecom: true,
          includeAnalytics: true,
        }
      );
      setLastGeneratedFilename(filename);
      setPdfToast(`Downloaded ${filename}`);
      setTimeout(() => setPdfToast(null), 4000);
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-[#071120] dark:text-slate-100">
      <Navbar
        activeSection={activeSection}
        onNavigate={handleNavigate}
        onGeneratePdf={() => handleGeneratePdf()}
        isGeneratingPdf={isGeneratingPdf}
        isDark={isDark}
        onToggleTheme={() => setIsDark((prev) => !prev)}
      />

      <main>
        <HeroSection
          onNavigate={handleNavigate}
          onGeneratePdf={() => handleGeneratePdf()}
          isGeneratingPdf={isGeneratingPdf}
        />

        <NetworkingSection activeTab={networkingTab} onTabChange={setNetworkingTab} />

        <TelecomSection activeTab={telecomTab} onTabChange={setTelecomTab} />

        <AnalyticsSection
          selectedProfileId={selectedProfileId}
          onProfileChange={setSelectedProfileId}
          timeframe={timeframe}
          onTimeframeChange={setTimeframe}
          isDark={isDark}
          onGeneratePdf={() => handleGeneratePdf()}
          isGeneratingPdf={isGeneratingPdf}
        />

        <ResourcesAndAboutSection
          selectedProfileId={selectedProfileId}
          timeframe={timeframe}
          onGeneratePdf={handleGeneratePdf}
          isGeneratingPdf={isGeneratingPdf}
          lastGeneratedFilename={lastGeneratedFilename}
        />
      </main>

      {/* Clean Quiet Footer */}
      <footer className="border-t border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-[#050C17]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8 dark:text-slate-400">
          <div>
            <p className="font-display font-semibold text-slate-900 dark:text-white">
              Network &amp; Telecom Analytics Hub
            </p>
            <p className="mt-1">
              Computer Networking, Telecommunication Systems &amp; Simulated Telemetry Platform · &copy; {new Date().getFullYear()}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-5">
            <a href="#overview" onClick={(e) => { e.preventDefault(); handleNavigate('overview'); }} className="hover:text-cyan-700 dark:hover:text-cyan-400">
              Overview
            </a>
            <a href="#networking" onClick={(e) => { e.preventDefault(); handleNavigate('networking'); }} className="hover:text-cyan-700 dark:hover:text-cyan-400">
              Networking
            </a>
            <a href="#telecom" onClick={(e) => { e.preventDefault(); handleNavigate('telecom'); }} className="hover:text-cyan-700 dark:hover:text-cyan-400">
              Telecom
            </a>
            <a href="#analytics" onClick={(e) => { e.preventDefault(); handleNavigate('analytics'); }} className="hover:text-cyan-700 dark:hover:text-cyan-400">
              Analytics
            </a>
            <a href="#resources" onClick={(e) => { e.preventDefault(); handleNavigate('resources'); }} className="hover:text-cyan-700 dark:hover:text-cyan-400">
              PDF &amp; Resources
            </a>
          </div>
        </div>
      </footer>

      {/* Non-intrusive PDF Download Confirmation Toast */}
      {pdfToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-lg border border-cyan-500/40 bg-white px-4 py-3 text-xs font-semibold text-slate-900 shadow-lg dark:bg-[#0B172A] dark:text-white"
        >
          <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>{pdfToast}</span>
        </div>
      )}
    </div>
  );
}
