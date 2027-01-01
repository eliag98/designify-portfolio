import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Box, Facebook, Instagram, Layers, Lock,
  Mail, MessageCircle, Printer, Search, Sparkles,
} from 'lucide-react';
import { DesignifyLogo } from '../components/DesignifyLogo';
import { ProjectModal } from '../components/ProjectModal';
import { StudioImage } from '../components/StudioImage';
import { BlockCategory, ContentBlock, PortfolioData } from '../types';
import { loadPortfolioContent } from '../utils/storage';

const CATEGORIES: ('All' | BlockCategory)[] = ['All', 'Graphic Design', 'Custom Prints', '3D Modeling'];

export const Portfolio: React.FC = () => {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [activeCategory, setActiveCategory] = useState<'All' | BlockCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    loadPortfolioContent().then(({ data: loaded }) => setData(loaded));
  }, []);

  const visibleBlocks = useMemo(
    () => (data?.blocks ?? []).filter((b) => b.visible),
    [data]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: visibleBlocks.length };
    for (const c of CATEGORIES.slice(1)) {
      counts[c] = visibleBlocks.filter((b) => b.category === c).length;
    }
    return counts;
  }, [visibleBlocks]);

  const filteredBlocks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return visibleBlocks.filter((b) => {
      const catOk = activeCategory === 'All' || b.category === activeCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        b.title.toLowerCase().includes(q) ||
        b.shortDescription.toLowerCase().includes(q) ||
        b.fullDescription.toLowerCase().includes(q) ||
        b.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [visibleBlocks, activeCategory, query]);

  const projectModalList = useMemo(
    () => filteredBlocks.filter((b) => b.type === 'project'),
    [filteredBlocks]
  );
  const selectedIdx = projectModalList.findIndex((p) => p.id === selectedId);
  const selectedProject: ContentBlock | null = selectedIdx >= 0 ? projectModalList[selectedIdx] : null;

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0B0F] text-sm text-[#A1A1AA]">
        Loading Designify Studio...
      </div>
    );
  }

  const { siteConfig } = data;
  const whatsappClean = siteConfig.whatsappNumber.replace(/[^\d]/g, '');

  if (siteConfig.maintenanceMode) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#0B0B0F] px-6 text-center text-[#F4F4F6]">
        <div
          className="pointer-events-none absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 50% 35%, var(--accent-primary), transparent 55%)',
          }}
        />

        <div className="relative z-10 flex max-w-xl flex-col items-center">
          <DesignifyLogo brandName={siteConfig.brandName} />

          <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-[#262630] bg-[#14141A] px-3.5 py-1 text-xs font-semibold text-accent">
            <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
            Under Development
          </div>

          <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-5xl">
            Crafting something bold in the studio.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA] sm:text-base">
            We&apos;re currently curating our graphic design, custom sublimation prints, and 3D modeling showcase. Check back soon—or reach out directly for custom orders.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {siteConfig.email && (
              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#14141A] px-4 py-2.5 text-xs font-semibold text-[#F4F4F6] transition hover:border-accent"
              >
                <Mail className="h-4 w-4 text-accent" /> Email
              </a>
            )}
            {siteConfig.instagramUrl && (
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#14141A] px-4 py-2.5 text-xs font-semibold text-[#F4F4F6] transition hover:border-accent"
              >
                <Instagram className="h-4 w-4 text-accent" /> Instagram
              </a>
            )}
            {siteConfig.facebookUrl && (
              <a
                href={siteConfig.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#14141A] px-4 py-2.5 text-xs font-semibold text-[#F4F4F6] transition hover:border-accent"
              >
                <Facebook className="h-4 w-4 text-accent" /> Facebook
              </a>
            )}
            {whatsappClean && (
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#14141A] px-4 py-2.5 text-xs font-semibold text-[#F4F4F6] transition hover:border-accent"
              >
                <MessageCircle className="h-4 w-4 text-accent" /> WhatsApp
              </a>
            )}
          </div>
        </div>

        <Link
          to="/admin"
          title="Studio Admin"
          className="fixed bottom-5 right-5 z-10 rounded-lg border border-[#262630] bg-[#14141A] p-2.5 text-[#71717A] transition hover:border-[#3F3F50] hover:text-accent"
        >
          <Lock className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F4F4F6]">
      {/* Sticky Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#262630] bg-[#0B0B0F]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-left">
            <DesignifyLogo brandName={siteConfig.brandName} />
          </button>

          <nav className="flex items-center gap-5 text-sm text-[#A1A1AA]">
            <button onClick={() => scrollTo('work')} className="hover:text-[#F4F4F6] transition">
              Work
            </button>
            <button onClick={() => scrollTo('services')} className="hidden sm:inline hover:text-[#F4F4F6] transition">
              Services
            </button>
            <button onClick={() => scrollTo('about')} className="hidden sm:inline hover:text-[#F4F4F6] transition">
              About
            </button>
            <button onClick={() => scrollTo('contact')} className="hover:text-[#F4F4F6] transition">
              Contact
            </button>
            <Link
              to="/admin"
              title="Manage Site"
              className="rounded-lg border border-[#262630] p-2 text-[#71717A] transition hover:border-[#3F3F50] hover:text-accent"
            >
              <Lock className="h-4 w-4" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pb-14 pt-16 sm:px-6 sm:pt-24">
        <div className="inline-flex items-center gap-2 rounded-full border border-[#262630] bg-[#14141A] px-3.5 py-1 text-xs font-medium text-accent">
          <Sparkles className="h-3.5 w-3.5" />
          Available for Custom Orders & Branding
        </div>
        <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight text-[#F4F4F6] sm:text-5xl lg:text-6xl">
          {siteConfig.heroTitle}
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#A1A1AA] sm:text-lg">
          {siteConfig.heroSubtitle}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            onClick={() => scrollTo('work')}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white transition hover:bg-accent-hover"
          >
            Explore Work <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={() => scrollTo('contact')}
            className="rounded-lg border border-[#262630] bg-[#14141A] px-5 py-3 text-sm font-semibold text-[#F4F4F6] transition hover:border-[#3F3F50]"
          >
            Get in Touch
          </button>
        </div>
      </section>

      {/* Dynamic Portfolio & Content Grid */}
      <section id="work" className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-4 border-b border-[#262630] pb-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-[#262630] bg-[#14141A] text-[#A1A1AA] hover:border-[#3F3F50] hover:text-[#F4F4F6]'
                  }`}
                >
                  {cat} ({categoryCounts[cat] ?? 0})
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, mugs, 3D..."
              className="w-full rounded-lg border border-[#262630] bg-[#14141A] py-2 pl-9 pr-3 text-sm text-[#F4F4F6] placeholder-[#71717A] focus:border-accent focus:outline-none"
            />
          </div>
        </div>

        {filteredBlocks.length === 0 ? (
          <div className="my-12 rounded-2xl border border-dashed border-[#262630] bg-[#14141A] p-12 text-center">
            <p className="text-sm text-[#A1A1AA]">No matching blocks found. Try clearing your filter or search.</p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredBlocks.map((block) => {
              if (block.type === 'text_section') {
                return (
                  <div
                    key={block.id}
                    className="col-span-1 rounded-2xl border border-[#262630] bg-[#14141A] p-6 md:col-span-2 lg:col-span-3"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-accent">
                      <Sparkles className="h-3.5 w-3.5" /> Studio Note • {block.category}
                    </div>
                    <h3 className="mt-2 text-xl font-bold text-[#F4F4F6]">{block.title}</h3>
                    <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#A1A1AA]">
                      {block.fullDescription || block.shortDescription}
                    </p>
                  </div>
                );
              }

              if (block.type === 'service') {
                return (
                  <div
                    key={block.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#262630] bg-[#14141A] p-6 transition duration-200 hover:-translate-y-0.5 hover:border-[#3F3F50]"
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="rounded-full bg-[#1A1A22] px-2.5 py-0.5 text-xs font-medium text-[#A1A1AA]">
                          {block.category}
                        </span>
                        {block.featured && (
                          <span className="rounded-full bg-accent/15 px-2 py-0.5 text-[11px] font-semibold text-accent">
                            Popular Service
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-[#F4F4F6]">{block.title}</h3>
                      <p className="mt-2 text-sm text-[#A1A1AA]">{block.shortDescription}</p>
                    </div>
                    {block.tags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {block.tags.map((t) => (
                          <span key={t} className="rounded bg-[#0B0B0F] px-2 py-0.5 text-[11px] text-[#71717A]">
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                );
              }

              // Standard 'project' card
              return (
                <article
                  key={block.id}
                  onClick={() => setSelectedId(block.id)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-[#262630] bg-[#14141A] transition duration-200 hover:-translate-y-1 hover:border-[#3F3F50]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#0B0B0F]">
                    <StudioImage
                      src={block.imageUrl}
                      alt={block.title}
                      category={block.category}
                      className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    {block.featured && (
                      <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-accent">{block.category}</span>
                      <span className="text-[#71717A]">{block.date}</span>
                    </div>
                    <h3 className="mt-2 text-base font-bold text-[#F4F4F6] group-hover:text-white line-clamp-1">
                      {block.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-[#A1A1AA] line-clamp-2">{block.shortDescription}</p>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* About & Services Strip */}
      <section id="services" className="border-t border-[#262630] bg-[#14141A]/50 py-16">
        <div id="about" className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <span className="text-xs font-semibold uppercase tracking-widest text-accent">About the Studio</span>
              <h2 className="mt-2 text-2xl font-bold tracking-tight text-[#F4F4F6]">
                Crafted digitally, finished by hand.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A1A1AA]">{siteConfig.aboutText}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              <div className="rounded-xl border border-[#262630] bg-[#14141A] p-5">
                <Layers className="h-6 w-6 text-accent" />
                <h3 className="mt-3 text-sm font-bold">Vector & Brand Design</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                  Logos, loyalty punch cards, engagement invites & crisp Illustrator print templates.
                </p>
              </div>
              <div className="rounded-xl border border-[#262630] bg-[#14141A] p-5">
                <Printer className="h-6 w-6 text-accent" />
                <h3 className="mt-3 text-sm font-bold">Custom Sublimation</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                  Ceramic & magic heat-sensitive mugs, custom UV phone cases, and studio gift sets.
                </p>
              </div>
              <div className="rounded-xl border border-[#262630] bg-[#14141A] p-5">
                <Box className="h-6 w-6 text-accent" />
                <h3 className="mt-3 text-sm font-bold">Blender 3D & Printing</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#A1A1AA]">
                  Functional STL/PLA prints, product mockups, and realistic Cycles studio renders.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer & Contact */}
      <footer id="contact" className="border-t border-[#262630] bg-[#0B0B0F] py-12">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6">
          <div>
            <DesignifyLogo brandName={siteConfig.brandName} />
            <p className="mt-2 text-xs text-[#71717A]">{siteConfig.tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {siteConfig.email && (
              <a
                href={`mailto:${siteConfig.email}`}
                className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#14141A] px-3.5 py-2 text-xs font-medium text-[#F4F4F6] transition hover:border-accent"
              >
                <Mail className="h-3.5 w-3.5 text-accent" /> Email
              </a>
            )}
            {siteConfig.instagramUrl && (
              <a
                href={siteConfig.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#14141A] px-3.5 py-2 text-xs font-medium text-[#F4F4F6] transition hover:border-accent"
              >
                <Instagram className="h-3.5 w-3.5 text-accent" /> Instagram
              </a>
            )}
            {siteConfig.facebookUrl && (
              <a
                href={siteConfig.facebookUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#14141A] px-3.5 py-2 text-xs font-medium text-[#F4F4F6] transition hover:border-accent"
              >
                <Facebook className="h-3.5 w-3.5 text-accent" /> Facebook
              </a>
            )}
            {whatsappClean && (
              <a
                href={`https://wa.me/${whatsappClean}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#14141A] px-3.5 py-2 text-xs font-medium text-[#F4F4F6] transition hover:border-accent"
              >
                <MessageCircle className="h-3.5 w-3.5 text-accent" /> WhatsApp
              </a>
            )}
          </div>
        </div>

        <div className="mx-auto mt-8 flex max-w-6xl items-center justify-between border-t border-[#262630] px-4 pt-6 text-xs text-[#71717A] sm:px-6">
          <span>© {new Date().getFullYear()} {siteConfig.brandName}. All rights reserved.</span>
          <Link to="/admin" className="hover:text-[#A1A1AA] transition">
            Manage Site
          </Link>
        </div>
      </footer>

      <ProjectModal
        project={selectedProject}
        hasPrev={selectedIdx > 0}
        hasNext={selectedIdx >= 0 && selectedIdx < projectModalList.length - 1}
        onPrev={() => selectedIdx > 0 && setSelectedId(projectModalList[selectedIdx - 1].id)}
        onNext={() =>
          selectedIdx < projectModalList.length - 1 && setSelectedId(projectModalList[selectedIdx + 1].id)
        }
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
};
