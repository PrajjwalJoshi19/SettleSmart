import React from 'react';
import { formatCurrency, getInitials, getBalanceClass } from '../utils/helpers';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

export default function BalanceCard({ balance }) {
  const isPositive = balance.netBalancePaise > 0;
  const isNegative = balance.netBalancePaise < 0;
  return (
    <div className="flex items-center justify-between p-4 bg-bg-elevated rounded-xl border border-border hover:border-brand/20 transition-all">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-bg-card flex items-center justify-center text-sm font-semibold text-text-secondary">
          {getInitials(balance.name)}
        </div>
        <div>
          <p className="font-medium text-text-primary text-sm">{balance.name}</p>
          <p className="text-xs text-text-muted">
            {isPositive ? 'is owed' : isNegative ? 'owes' : 'settled up'}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        {isPositive && <TrendingUp size={16} className="text-positive" />}
        {isNegative && <TrendingDown size={16} className="text-negative" />}
        {!isPositive && !isNegative && <Minus size={16} className="text-text-muted" />}
        <span className={`font-semibold text-sm ${getBalanceClass(balance.netBalancePaise)}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
          {formatCurrency(Math.abs(balance.netBalancePaise))}
        </span>
      </div>
    </div>
  );
}
