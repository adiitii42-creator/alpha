import React, { useMemo, useState } from 'react';
import { FileDown, Menu, Moon, Search, Sun, X } from 'lucide-react';
import { SEARCHABLE_TOPICS, SearchableTopic, SectionId } from '../data/platformData';

interface NavbarProps {
  activeSection: SectionId;
  onNavigate: (section: SectionId, subTab?: string) => void;
  onGeneratePdf: () => void;
  isGeneratingPdf: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
}

const NAV_ITEMS: { id: SectionId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'networking', label: 'Networking' },
  { id: 'telecom', label: 'Telecom' },
  { id: 'analytics', label: 'Analytics' },
  { id: 'resources', label: 'Resources' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeSection,
  onNavigate,
  onGeneratePdf,
  isGeneratingPdf,
  isDark,
  onToggleTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);

  const searchResults = useMemo<SearchableTopic[]>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return SEARCHABLE_TOPICS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.keywords.some((kw) => kw.includes(q))
    ).slice(0, 6);
  }, [searchQuery]);

  const handleSelectTopic = (topic: SearchableTopic) => {
    onNavigate(topic.section, topic.subTab);
    setSearchQuery('');
    setSearchFocused(false);
    setMobileMenuOpen(false);
  };

  return (
    <div className="w-full">
      {/* Sticky Single-Row 3-Zone Top Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#071120]/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#overview"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('overview');
            }}
            className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded sm:text-lg dark:text-white"
          >
            Network &amp; Telecom Analytics Hub
          </a>

          {/* Zone 2: 5 Clean Single-Line Nav Links */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.id;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                  }}
                  className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 rounded ${
                    isActive
                      ? 'text-cyan-700 dark:text-cyan-400'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 transition-opacity ${
                      isActive ? 'bg-cyan-600 opacity-100 dark:bg-cyan-400' : 'opacity-0'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action + Mobile Drawer Button */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGeneratePdf}
              disabled={isGeneratingPdf}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-cyan-700 disabled:opacity-60 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
            >
              <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isGeneratingPdf ? 'Building PDF...' : 'Generate PDF Report'}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              className="inline-flex md:hidden items-center justify-center rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:text-slate-200 dark:hover:bg-slate-800/70"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white px-4 py-4 md:hidden dark:border-slate-800 dark:bg-[#0B172A]">
            <nav className="flex flex-col gap-2">
              {NAV_ITEMS.map((item) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium ${
                    activeSection === item.id
                      ? 'bg-cyan-50 text-cyan-800 dark:bg-cyan-950/60 dark:text-cyan-300'
                      : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60'
                  }`}
                >
                  {item.label}
                </a>
              ))}
              <a
                href="#about"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('about');
                  setMobileMenuOpen(false);
                }}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/60"
              >
                About &amp; Contact
              </a>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onGeneratePdf();
                }}
                disabled={isGeneratingPdf}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white dark:bg-cyan-500 dark:text-slate-950"
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>{isGeneratingPdf ? 'Building PDF...' : 'Generate PDF Report'}</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* Non-sticky Workspace Utility Strip: Search, Theme Switch & About link */}
      <div className="border-b border-slate-200/80 bg-slate-100/70 dark:border-slate-800/70 dark:bg-[#0B172A]/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6 lg:px-8">
          {/* Search Input with Live Topic Dropdown */}
          <div className="relative w-full max-w-md flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search OSI layers, 5G, IPv6 subnetting, latency..."
              aria-label="Search networking, telecom, and analytics topics"
              className="w-full rounded-lg border border-slate-300/90 bg-white py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-[#071120] dark:text-slate-100 dark:placeholder:text-slate-500"
            />

            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-full z-30 mt-1.5 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-[#0F1E36]">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                    {searchResults.map((topic) => (
                      <li key={topic.id}>
                        <button
                          type="button"
                          onMouseDown={() => handleSelectTopic(topic)}
                          className="flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-800/70"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {topic.title}
                            </span>
                            <span className="text-xs font-medium text-cyan-700 dark:text-cyan-400">
                              {topic.category}
                            </span>
                          </div>
                          <span className="text-xs text-slate-500 dark:text-slate-400 line-clamp-1">
                            {topic.summary}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-4 py-3 text-xs text-slate-500 dark:text-slate-400">
                    No matching modules for &ldquo;{searchQuery}&rdquo;. Try OSI, 5G, fiber, or bandwidth.
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <a
              href="#about"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('about');
              }}
              className="text-xs font-medium text-slate-600 hover:text-cyan-700 whitespace-nowrap shrink-0 dark:text-slate-300 dark:hover:text-cyan-400"
            >
              About &amp; Contact
            </a>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Navy Mode'}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 whitespace-nowrap shrink-0 dark:border-slate-700 dark:bg-[#071120] dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isDark ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-cyan-700" aria-hidden="true" />
                  <span>Dark Navy</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
