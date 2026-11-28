import React, { useState } from 'react';
import { BookOpen, Check, Download, FileDown, FileText, Mail, Send } from 'lucide-react';
import {
  ANALYTICS_PROFILES,
  AnalyticsProfile,
  DOWNLOADABLE_RESOURCES,
  DownloadableResource,
} from '../data/platformData';
import { PdfReportOptions } from '../utils/pdfGenerator';

interface ResourcesAndAboutSectionProps {
  selectedProfileId: AnalyticsProfile['id'];
  timeframe: '24h' | '7d' | '30d';
  onGeneratePdf: (customOptions?: PdfReportOptions) => Promise<void>;
  isGeneratingPdf: boolean;
  lastGeneratedFilename: string | null;
}

export const ResourcesAndAboutSection: React.FC<ResourcesAndAboutSectionProps> = ({
  selectedProfileId,
  timeframe,
  onGeneratePdf,
  isGeneratingPdf,
  lastGeneratedFilename,
}) => {
  const [includeNetworking, setIncludeNetworking] = useState(true);
  const [includeTelecom, setIncludeTelecom] = useState(true);
  const [includeAnalytics, setIncludeAnalytics] = useState(true);
  const [authorNote, setAuthorNote] = useState('');
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactStatus, setContactStatus] = useState<'idle' | 'error' | 'submitted'>('idle');

  const handleResourceDownload = (res: DownloadableResource) => {
    const content = res.generateContent();
    const blob = new Blob([content], { type: res.mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = res.filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDownloadedId(res.id);
    setTimeout(() => setDownloadedId(null), 2400);
  };

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !contactEmail.includes('@') || contactMessage.trim().length < 8) {
      setContactStatus('error');
      return;
    }
    setContactStatus('submitted');
    setContactName('');
    setContactEmail('');
    setContactMessage('');
  };

  const activeProfile =
    ANALYTICS_PROFILES.find((p) => p.id === selectedProfileId) || ANALYTICS_PROFILES[0];

  return (
    <>
      {/* SECTION 04: PDF REPORT GENERATOR & LEARNING RESOURCES */}
      <section id="resources" className="border-b border-slate-200 py-14 dark:border-slate-800/80">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-700 dark:text-cyan-400">
              Section 04 · Engineering Export &amp; Study Repository
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl text-balance dark:text-white">
              Automated A4 PDF Report &amp; Downloadable Resources
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
              Compile a publication-ready A4 technical report with cover page, reference tables,
              embedded telemetry charts, findings, and academic citations—or download standalone
              engineering cheat sheets.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Dedicated PDF Report Studio */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex items-center gap-2.5">
                <FileText className="h-5 w-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Generate Custom A4 PDF Report
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                Includes formatted cover page, running headers and footers with page numbers,
                structured comparison tables, high-resolution Chart.js visualizations for{' '}
                <strong className="text-slate-900 dark:text-white">{activeProfile.label}</strong> ({timeframe.toUpperCase()}), key observations, and standards references.
              </p>

              <div className="mt-5 space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Included Report Chapters
                </p>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 cursor-pointer dark:border-slate-800 dark:bg-[#071120]">
                    <input
                      type="checkbox"
                      checked={includeNetworking}
                      onChange={(e) => setIncludeNetworking(e.target.checked)}
                      className="accent-cyan-600"
                    />
                    <span className="text-slate-800 dark:text-slate-200">Networking</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 cursor-pointer dark:border-slate-800 dark:bg-[#071120]">
                    <input
                      type="checkbox"
                      checked={includeTelecom}
                      onChange={(e) => setIncludeTelecom(e.target.checked)}
                      className="accent-cyan-600"
                    />
                    <span className="text-slate-800 dark:text-slate-200">Telecom</span>
                  </label>
                  <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 cursor-pointer dark:border-slate-800 dark:bg-[#071120]">
                    <input
                      type="checkbox"
                      checked={includeAnalytics}
                      onChange={(e) => setIncludeAnalytics(e.target.checked)}
                      className="accent-cyan-600"
                    />
                    <span className="text-slate-800 dark:text-slate-200">Analytics &amp; Charts</span>
                  </label>
                </div>

                <div>
                  <label htmlFor="pdf-author-note" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Optional Cover Note / Reviewer Name
                  </label>
                  <input
                    id="pdf-author-note"
                    type="text"
                    value={authorNote}
                    onChange={(e) => setAuthorNote(e.target.value)}
                    placeholder="e.g., Prepared by Network Operations Team — Q4 Capacity Review"
                    className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-[#071120] dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() =>
                    onGeneratePdf({
                      profileId: selectedProfileId,
                      timeframe,
                      includeNetworking,
                      includeTelecom,
                      includeAnalytics,
                      authorNote,
                    })
                  }
                  disabled={isGeneratingPdf}
                  className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-cyan-700 disabled:opacity-60 whitespace-nowrap shrink-0 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  <span>{isGeneratingPdf ? 'Compiling A4 PDF...' : 'Generate & Download PDF'}</span>
                </button>

                {lastGeneratedFilename && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Downloaded {lastGeneratedFilename}</span>
                  </span>
                )}
              </div>
            </div>

            {/* Downloadable Learning Resources */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Downloadable Learning Resources
                </h3>
              </div>

              <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                {DOWNLOADABLE_RESOURCES.map((res) => (
                  <div
                    key={res.id}
                    className="flex flex-col justify-between gap-3 py-3.5 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {res.category} · {res.format} · {res.sizeLabel}
                      </p>
                      <h4 className="mt-0.5 font-display text-sm font-semibold text-slate-900 dark:text-white">
                        {res.title}
                      </h4>
                      <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                        {res.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleResourceDownload(res)}
                      className="inline-flex items-center gap-1.5 self-start rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-100 whitespace-nowrap shrink-0 sm:self-center dark:border-slate-700 dark:bg-[#071120] dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      {downloadedId === res.id ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                          <span>Saved</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                          <span>Download</span>
                        </>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05: ABOUT & CONTACT */}
      <section id="about" className="py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-wide text-cyan-700 dark:text-cyan-400">
                About the Platform
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 text-balance dark:text-white">
                Built for network engineers, students, and systems analysts.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Network &amp; Telecom Analytics Hub bridges theoretical protocol fundamentals with
                hands-on modeling labs. Every interactive calculator—from IPv4 CIDR subnetting and
                topology fault injection to Shannon-Hartley modulation and orbital light-delay
                modeling—runs deterministically in your browser alongside simulated telemetry charts
                and automated A4 PDF reporting.
              </p>
              <dl className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-200 pt-5 text-xs dark:border-slate-800">
                <div>
                  <dt className="font-semibold text-slate-900 dark:text-white">Standards Grounded</dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-300">
                    ISO/OSI, IETF RFC 791/8200, IEEE 802.3/11, 3GPP 5G NR, ITU-T G.652
                  </dd>
                </div>
                <div>
                  <dt className="font-semibold text-slate-900 dark:text-white">Analytics Transparency</dt>
                  <dd className="mt-1 text-slate-600 dark:text-slate-300">
                    All dashboard datasets are clearly marked as simulated baseline telemetry.
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#0B172A]">
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Contact &amp; Technical Feedback
                </h3>
              </div>

              <form onSubmit={handleContactSubmit} className="mt-4 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder="Alex Rivera"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-[#071120] dark:text-white"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      value={contactEmail}
                      onChange={(e) => setContactEmail(e.target.value)}
                      placeholder="alex@networklab.org"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-[#071120] dark:text-white"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-msg" className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Inquiry or Topic Request
                  </label>
                  <textarea
                    id="contact-msg"
                    rows={3}
                    value={contactMessage}
                    onChange={(e) => setContactMessage(e.target.value)}
                    placeholder="Share feedback on simulations, protocol references, or telemetry models..."
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900 focus:border-cyan-500 focus:outline-none dark:border-slate-700 dark:bg-[#071120] dark:text-white"
                  />
                </div>

                {contactStatus === 'error' && (
                  <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
                    Please provide your name, a valid email address, and a message of at least 8 characters.
                  </p>
                )}

                {contactStatus === 'submitted' && (
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    Thank you. Your technical inquiry has been recorded.
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 whitespace-nowrap shrink-0 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Send Message</span>
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};
