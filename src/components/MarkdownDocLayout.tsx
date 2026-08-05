"use client";

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowUp, 
  Search, 
  Clock, 
  ChevronRight, 
  Copy, 
  Check, 
  List, 
  Sparkles,
  FileText,
  ShieldCheck,
  LifeBuoy
} from 'lucide-react';
import Link from 'next/link';
import clsx from 'clsx';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { ParsedMarkdown } from '@/lib/markdown';

interface MarkdownDocLayoutProps {
  doc: ParsedMarkdown;
  subtitle: string;
  badge: string;
  iconType: 'privacy' | 'terms' | 'support';
}

export default function MarkdownDocLayout({
  doc,
  subtitle,
  badge,
  iconType,
}: MarkdownDocLayoutProps) {
  const [activeId, setActiveId] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileTocOpen, setIsMobileTocOpen] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  // Set up intersection observer for headings to track active TOC item
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 400) {
        setShowBackToTop(true);
      } else {
        setShowBackToTop(false);
      }
    };

    window.addEventListener('scroll', handleScroll);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0.1 }
    );

    const headings = contentRef.current?.querySelectorAll('h2[id], h3[id]');
    headings?.forEach((heading) => observer.observe(heading));

    return () => {
      window.removeEventListener('scroll', handleScroll);
      headings?.forEach((heading) => observer.unobserve(heading));
    };
  }, [doc]);

  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Filter content highlight if search is used
  const displayHtml = React.useMemo(() => {
    if (!searchQuery.trim()) return doc.htmlContent;
    try {
      const escapedQuery = searchQuery.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`(${escapedQuery})`, 'gi');
      return doc.htmlContent.replace(
        regex,
        '<mark class="bg-purple-500/30 text-purple-200 px-1 py-0.5 rounded border border-purple-500/50">$1</mark>'
      );
    } catch {
      return doc.htmlContent;
    }
  }, [doc.htmlContent, searchQuery]);

  const IconComponent = {
    privacy: ShieldCheck,
    terms: FileText,
    support: LifeBuoy,
  }[iconType];

  return (
    <div className="min-h-screen bg-[#070709] text-white font-sans selection:bg-purple-500/30">
      <Navbar />

      {/* Hero Banner Header */}
      <section className="relative pt-32 pb-16 px-6 overflow-hidden border-b border-white/5 bg-gradient-to-b from-purple-950/20 via-[#070709] to-[#070709]">
        {/* Background glow orb */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto relative z-10">
          {/* Breadcrumb */}
          <nav className="flex items-center gap-2 text-xs text-gray-400 mb-6">
            <Link href="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-purple-400 font-medium">{badge}</span>
            <ChevronRight className="w-3.5 h-3.5 text-gray-600" />
            <span className="text-gray-300 font-semibold truncate max-w-[200px]">{doc.title}</span>
          </nav>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-semibold uppercase tracking-wider mb-4">
                <IconComponent className="w-4 h-4 text-purple-400" />
                {badge}
              </div>

              <h1 className="text-4xl md:text-6xl font-black tracking-tight text-white mb-4">
                {doc.title}
              </h1>

              <p className="text-lg text-gray-400 max-w-2xl font-light">
                {subtitle}
              </p>

              {doc.lastUpdated && (
                <div className="flex items-center gap-2 mt-4 text-sm text-gray-400 font-medium">
                  <Clock className="w-4 h-4 text-purple-400" />
                  <span>Last Updated: {doc.lastUpdated}</span>
                </div>
              )}
            </div>

            {/* Quick Action buttons & search */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search in document */}
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search in page..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-white/[0.03] border border-white/10 rounded-full text-sm text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/50 transition-all"
                />
                {searchQuery && (
                  <button 
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-gray-400 hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Share / Copy link */}
              <button
                onClick={handleCopyLink}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 rounded-full text-sm font-medium text-gray-300 hover:text-white transition-all active:scale-95"
              >
                {copied ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4 text-gray-400" />}
                <span>{copied ? 'Copied Link!' : 'Share'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {/* Mobile TOC Drawer Toggle */}
        {doc.toc.length > 0 && (
          <div className="lg:hidden mb-8">
            <button
              onClick={() => setIsMobileTocOpen(!isMobileTocOpen)}
              className="w-full flex items-center justify-between px-5 py-3.5 bg-white/[0.03] border border-white/10 rounded-2xl text-sm font-medium text-purple-300 hover:bg-white/[0.06] transition-colors"
            >
              <div className="flex items-center gap-2">
                <List className="w-4 h-4 text-purple-400" />
                <span>Table of Contents ({doc.toc.length} sections)</span>
              </div>
              <ChevronRight className={clsx("w-4 h-4 transition-transform duration-200", isMobileTocOpen && "rotate-90")} />
            </button>

            <AnimatePresence>
              {isMobileTocOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mt-2 p-4 bg-[#0F0F13] border border-white/10 rounded-2xl"
                >
                  <ul className="space-y-2 text-sm">
                    {doc.toc.map((item) => (
                      <li key={item.id} style={{ paddingLeft: `${(item.level - 2) * 12}px` }}>
                        <a
                          href={`#${item.id}`}
                          onClick={() => setIsMobileTocOpen(false)}
                          className={clsx(
                            "block py-1.5 px-3 rounded-lg text-sm transition-colors",
                            activeId === item.id 
                              ? "bg-purple-500/20 text-purple-300 font-semibold" 
                              : "text-gray-400 hover:text-white hover:bg-white/[0.03]"
                          )}
                        >
                          {item.text}
                        </a>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Table of Contents - Desktop Sticky Sidebar */}
          {doc.toc.length > 0 && (
            <aside className="hidden lg:block lg:col-span-3 sticky top-28 space-y-6">
              <div className="p-5 bg-white/[0.02] border border-white/10 rounded-2xl backdrop-blur-xl">
                <div className="flex items-center gap-2 pb-3 mb-3 border-b border-white/10 text-xs font-bold uppercase tracking-wider text-gray-400">
                  <List className="w-4 h-4 text-purple-400" />
                  On this page
                </div>
                <nav className="max-h-[calc(100vh-220px)] overflow-y-auto custom-scrollbar pr-2">
                  <ul className="space-y-1">
                    {doc.toc.map((item) => {
                      const isActive = activeId === item.id;
                      return (
                        <li key={item.id}>
                          <a
                            href={`#${item.id}`}
                            className={clsx(
                              "block py-1.5 px-3 rounded-lg text-xs transition-all duration-200 leading-snug",
                              item.level === 3 ? "ml-3 border-l border-white/10 pl-3" : "",
                              isActive
                                ? "bg-purple-500/20 text-purple-300 font-semibold border-l-2 border-purple-500 pl-2.5"
                                : "text-gray-400 hover:text-gray-200 hover:bg-white/[0.04]"
                            )}
                          >
                            {item.text}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>

              {/* Need Help Card */}
              <div className="p-5 bg-gradient-to-br from-purple-900/20 to-pink-900/20 border border-purple-500/20 rounded-2xl text-center">
                <Sparkles className="w-6 h-6 text-purple-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-white mb-1">Have Questions?</h4>
                <p className="text-xs text-gray-400 mb-3">Our support team is here to answer your privacy and legal queries.</p>
                <Link
                  href="/support"
                  className="inline-block px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-full text-xs font-semibold transition-colors"
                >
                  Contact Support
                </Link>
              </div>
            </aside>
          )}

          {/* Main Article Body */}
          <main className={clsx(
            "w-full",
            doc.toc.length > 0 ? "lg:col-span-9" : "lg:col-span-12 max-w-4xl mx-auto"
          )}>
            <div className="p-6 md:p-10 bg-white/[0.015] border border-white/10 rounded-3xl backdrop-blur-2xl shadow-2xl">
              <article 
                ref={contentRef}
                className="prose prose-invert max-w-none 
                  prose-headings:scroll-mt-28 prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white
                  prose-h1:text-3xl prose-h1:mb-6 prose-h1:border-b prose-h1:border-white/10 prose-h1:pb-4
                  prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h2:pt-4 prose-h2:border-t prose-h2:border-white/5
                  prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3 prose-h3:text-purple-300
                  prose-p:text-gray-300 prose-p:leading-relaxed prose-p:mb-4
                  prose-strong:text-white prose-strong:font-semibold
                  prose-ul:my-4 prose-ul:list-disc prose-ul:pl-6 prose-ul:space-y-2 prose-ul:text-gray-300
                  prose-ol:my-4 prose-ol:list-decimal prose-ol:pl-6 prose-ol:space-y-2 prose-ol:text-gray-300
                  prose-li:text-gray-300 prose-li:leading-relaxed
                  prose-hr:border-white/10 prose-hr:my-8
                  prose-blockquote:border-l-4 prose-blockquote:border-purple-500/80 prose-blockquote:bg-purple-950/20 prose-blockquote:px-5 prose-blockquote:py-3 prose-blockquote:rounded-r-xl prose-blockquote:text-gray-300 prose-blockquote:italic prose-blockquote:my-6
                "
                dangerouslySetInnerHTML={{ __html: displayHtml }}
              />
            </div>
          </main>
        </div>
      </div>

      {/* Floating Back to Top Button */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={scrollToTop}
            className="fixed bottom-8 right-8 z-50 p-3.5 bg-purple-600 hover:bg-purple-500 text-white rounded-full shadow-lg shadow-purple-600/30 transition-all hover:scale-110 active:scale-95"
            aria-label="Back to top"
          >
            <ArrowUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      <Footer />
    </div>
  );
}
