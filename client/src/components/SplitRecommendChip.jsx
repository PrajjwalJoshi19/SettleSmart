import React from 'react';
import { Sparkles } from 'lucide-react';

export default function SplitRecommendChip({ recommendation, confidence, onApply }) {
  if (!recommendation) return null;
  const labels = { equal: 'Equal Split', percentage: 'Percentage Split', exact: 'Exact Split' };
  return (
    <button
      onClick={onApply}
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all hover:scale-105 active:scale-95"
      style={{ background: 'rgba(16,185,129,0.1)', color: '#10B981', border: '1px solid rgba(16,185,129,0.3)' }}
    >
      <Sparkles size={12} />
      AI suggests: {labels[recommendation]}
      {confidence && <span className="opacity-70">({confidence.toFixed(0)}%)</span>}
    </button>
  );
}
