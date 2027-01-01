import React, { useEffect, useState } from 'react';
import { BlockCategory } from '../types';

interface Props {
  src: string;
  alt: string;
  category?: BlockCategory;
  className?: string;
}

export const StudioImage: React.FC<Props> = ({ src, alt, category = 'Other', className = '' }) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-[#111117] text-center p-4 ${className}`}
      >
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              'radial-gradient(circle at 20% 20%, var(--accent-primary), transparent 55%), radial-gradient(circle at 80% 80%, #2C2D30, transparent 50%)',
          }}
        />
        <div
          className="absolute inset-0 opacity-10"
          style={{
            backgroundImage:
              'linear-gradient(to right, #3F3F50 1px, transparent 1px), linear-gradient(to bottom, #3F3F50 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        <svg width="42" height="42" viewBox="0 0 100 100" className="relative mb-2 opacity-90">
          <circle cx="50" cy="50" r="46" fill="#1A1A22" stroke="#262630" strokeWidth="3" />
          <path d="M52 30 L39 68" stroke="var(--accent-primary)" strokeWidth="9" strokeLinecap="round" />
          <path
            d="M29 52 C28 32, 56 23, 67 33 C77 43, 68 70, 42 73 C25 75, 27 56, 55 49"
            fill="none"
            stroke="var(--accent-primary)"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>
        <span className="relative text-[11px] font-semibold uppercase tracking-widest text-[#A1A1AA]">
          {category}
        </span>
        <span className="relative mt-0.5 text-xs text-[#71717A] line-clamp-1 max-w-[200px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};