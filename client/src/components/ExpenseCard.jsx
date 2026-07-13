import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil } from 'lucide-react';
import { formatCurrency, formatDate, getCategoryIcon, getCategoryColor } from '../utils/helpers';
import Badge from './ui/Badge';

export default function ExpenseCard({ expense, currentUserId, onVoid, groupId }) {
  const navigate = useNavigate();

  const isMultiPayer = expense.payers && expense.payers.length > 0;
  const isYours = isMultiPayer
    ? expense.payers.some(p => (p.userId?._id || p.userId) === currentUserId)
    : expense.paidBy?._id === currentUserId || expense.paidBy === currentUserId;

  const yourSplit = expense.splits?.find(s => (s.userId?._id || s.userId) === currentUserId);

  const paidByLabel = isMultiPayer
    ? `${expense.payers.length} people paid`
    : (isYours ? 'You paid' : `${expense.paidBy?.name || 'Someone'} paid`);

  return (
    <div className="bg-bg-surface rounded-xl p-4 border border-border hover:border-brand/30 transition-all group">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
            style={{ background: `${getCategoryColor(expense.category)}20` }}>
            {getCategoryIcon(expense.category)}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-text-primary truncate">{expense.title}</p>
            <p className="text-xs text-text-muted">
              {paidByLabel} · {formatDate(expense.createdAt)}
            </p>
          </div>
        </div>
        <div className="text-right shrink-0">
          <p className="font-semibold text-text-primary">{formatCurrency(expense.amountPaise)}</p>
          {yourSplit && (
            <p className="text-xs text-text-secondary">Your share: {formatCurrency(yourSplit.amountPaise)}</p>
          )}
        </div>
      </div>
      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          <Badge variant="gray">{expense.category}</Badge>
          <Badge variant="gray">{expense.splitType}</Badge>
          {isMultiPayer && <Badge variant="brand">multi-payer</Badge>}
        </div>
        <div className="flex items-center gap-3 opacity-0 group-hover:opacity-100 transition-opacity">
          {isYours && groupId && (
            <button
              onClick={() => navigate(`/groups/${groupId}/expenses/${expense._id}/edit`)}
              className="text-xs text-text-muted hover:text-brand transition-colors flex items-center gap-1">
              <Pencil size={12} /> Edit
            </button>
          )}
          {(isYours || onVoid) && (
            <button onClick={() => onVoid?.(expense._id)}
              className="text-xs text-text-muted hover:text-negative transition-colors">
              Void
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
