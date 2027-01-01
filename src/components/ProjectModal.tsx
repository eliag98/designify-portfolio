import React, { useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight, ExternalLink, Tag, X } from 'lucide-react';
import { ContentBlock } from '../types';
import { StudioImage } from './StudioImage';

interface Props {
  project: ContentBlock | null;
  hasPrev: boolean;
  hasNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}

export const ProjectModal: React.FC<Props> = ({
  project,
  hasPrev,
  hasNext,
  onPrev,
  onNext,
  onClose,
}) => {
  useEffect(() => {
    if (!project) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && hasPrev) onPrev();
      if (e.key === 'ArrowRight' && hasNext) onNext();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, hasPrev, hasNext, onPrev, onNext, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#262630] bg-[#1A1A22] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#262630] px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="rounded-full bg-accent/15 px-2.5 py-0.5 text-xs font-semibold text-accent">
              {project.category}
            </span>
            {project.date && (
              <span className="flex items-center gap-1 text-xs text-[#71717A]">
                <Calendar className="h-3.5 w-3.5" />
                {project.date}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={onPrev}
              disabled={!hasPrev}
              className="rounded-lg border border-[#262630] p-1.5 text-[#A1A1AA] transition hover:border-[#3F3F50] hover:text-white disabled:opacity-30"
              aria-label="Previous project"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={onNext}
              disabled={!hasNext}
              className="rounded-lg border border-[#262630] p-1.5 text-[#A1A1AA] transition hover:border-[#3F3F50] hover:text-white disabled:opacity-30"
              aria-label="Next project"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              onClick={onClose}
              className="ml-2 rounded-lg border border-[#262630] p-1.5 text-[#A1A1AA] transition hover:border-[#3F3F50] hover:text-white"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto">
          <div className="aspect-[16/10] w-full bg-[#0B0B0F]">
            <StudioImage
              src={project.imageUrl}
              alt={project.title}
              category={project.category}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="space-y-4 p-6">
            <h2 className="text-2xl font-bold tracking-tight text-[#F4F4F6]">{project.title}</h2>
            <p className="leading-relaxed text-[#A1A1AA] whitespace-pre-line">
              {project.fullDescription || project.shortDescription}
            </p>

            {project.tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <Tag className="h-3.5 w-3.5 text-[#71717A]" />
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-md border border-[#262630] bg-[#14141A] px-2.5 py-1 text-xs text-[#A1A1AA]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {project.externalLink && (
              <div className="pt-2">
                <a
                  href={project.externalLink}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-hover"
                >
                  View External Link <ExternalLink className="h-4 w-4" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};