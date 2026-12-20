import React from 'react';

export const StarIcon: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M12 0c.9 6.3 5.7 11.1 12 12-6.3.9-11.1 5.7-12 12-.9-6.3-5.7-11.1-12-12C6.3 11.1 11.1 6.3 12 0z" />
  </svg>
);

export const ArrowLeftIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-4' }) => (
  <svg viewBox="0 0 24 20" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M23 10H2M10 2l-8 8 8 8" />
  </svg>
);

export const ArrowRightIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-4' }) => (
  <svg viewBox="0 0 24 20" className={className} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M1 10h21M14 2l8 8-8 8" />
  </svg>
);

export const SearchIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 26 26" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <circle cx="11" cy="11" r="8" />
    <path d="M17 17l7 7" />
  </svg>
);

export const BagIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 26 28" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
    <path d="M3 9h20l-1.5 17h-17z" />
    <path d="M8.5 9V6.5a4.5 4.5 0 0 1 9 0V9" />
  </svg>
);

export const PlayTriangleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 18" className={className} fill="currentColor" aria-hidden="true">
    <path d="M0 0l16 9-16 9z" />
  </svg>
);

export const PauseBarsIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 16 18" className={className} fill="currentColor" aria-hidden="true">
    <rect x="2" y="1" width="4" height="16" />
    <rect x="10" y="1" width="4" height="16" />
  </svg>
);

export const CloseIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 20 20" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
    <path d="M4 4l12 12M16 4L4 16" />
  </svg>
);
