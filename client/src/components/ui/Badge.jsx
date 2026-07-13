import React from 'react';
const variants = {
  green: 'bg-brand/10 text-brand border-brand/20',
  brand: 'bg-brand/10 text-brand border-brand/20',
  red: 'bg-negative/10 text-negative border-negative/20',
  amber: 'bg-accent/10 text-accent border-accent/20',
  blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  gray: 'bg-bg-card text-text-secondary border-border',
};
export default function Badge({ children, variant = 'gray', className = '' }) {
  return <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${variants[variant]} ${className}`}>{children}</span>;
}
