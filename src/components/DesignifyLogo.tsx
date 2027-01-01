import React from 'react';

interface Props {
  brandName?: string;
}

export const DesignifyLogo: React.FC<Props> = ({ brandName = 'DESIGNIFY' }) => (
  <div className="flex items-center gap-3 select-none">
    <svg
      width="36"
      height="36"
      viewBox="0 0 100 100"
      className="shrink-0 drop-shadow-sm"
      aria-hidden="true"
    >
      <circle cx="50" cy="50" r="48" fill="#2C2D30" stroke="#3F3F50" strokeWidth="2" />
      <path
        d="M52 28 L38 69"
        stroke="var(--accent-primary)"
        strokeWidth="10"
        strokeLinecap="round"
      />
      <path
        d="M27 52 C26 30, 56 20, 68 31 C79 42, 70 72, 42 75 C23 77, 25 56, 56 49"
        fill="none"
        stroke="var(--accent-primary)"
        strokeWidth="7.5"
        strokeLinecap="round"
      />
    </svg>
    <span className="font-sans text-lg font-extrabold tracking-[0.18em] text-[#F4F4F6] uppercase">
      {brandName}
    </span>
  </div>
);