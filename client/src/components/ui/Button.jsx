import React from 'react';

const variants = {
  primary: 'bg-brand hover:bg-brand-dark text-white shadow-lg shadow-brand/20',
  secondary: 'bg-bg-elevated hover:bg-bg-card text-text-primary border border-border',
  danger: 'bg-negative/10 hover:bg-negative/20 text-negative border border-negative/30',
  ghost: 'hover:bg-bg-elevated text-text-secondary hover:text-text-primary',
};
const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({ children, variant = 'primary', size = 'md', className = '', loading = false, disabled = false, ...props }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand/50 disabled:opacity-50 disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" />}
      {children}
    </button>
  );
}
