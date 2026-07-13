import React from 'react';

export default function Input({ label, error, className = '', ...props }) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-sm font-medium text-text-secondary">{label}</label>}
      <input
        className={`w-full px-4 py-2.5 rounded-lg bg-bg-elevated border ${error ? 'border-negative' : 'border-border'} text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand transition-colors ${className}`}
        {...props}
      />
      {error && <p className="text-xs text-negative">{error}</p>}
    </div>
  );
}
