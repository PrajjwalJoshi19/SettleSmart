import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle, Clock, AlertTriangle, ThumbsUp } from 'lucide-react';
import { expensesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { formatCurrency, formatDate } from '../utils/helpers';
import Navbar from '../components/layout/Navbar';
import { SkeletonCard } from '../components/ui/Skeleton';
import toast from 'react-hot-toast';

const STATUS_CONFIG = {
  confirmed: {
    label: 'Confirmed',
    icon: <CheckCircle size={14} />,
    classes: 'text-brand bg-brand/10 border-brand/20',
  },
  pending: {
    label: 'Pending',
    icon: <Clock size={14} />,
    classes: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20',
  },
  disputed: {
    label: 'Disputed',
    icon: <AlertTriangle size={14} />,
    classes: 'text-negative bg-negative/10 border-negative/20',
  },
};

export default function SettlementHistoryPage() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const [settlements, setSettlements] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    expensesAPI.getSettlementHistory(groupId)
      .then(res => setSettlements(res.data.data.settlements || []))
      .catch(() => toast.error('Failed to load settlement history.'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [groupId]);

  const handleConfirm = async (settlementId) => {
    try {
      await expensesAPI.confirmSettlement(settlementId);
      toast.success('Payment confirmed! Balances updated.');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to confirm.'); }
  };

  const handleDispute = async (settlementId) => {
    try {
      await expensesAPI.disputeSettlement(settlementId, 'Payment not received.');
      toast.error('Settlement disputed. Debt has been restored.');
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to dispute.'); }
  };

  return (
    <div className="space-y-6 page-enter">
      <Navbar title="Settlement History" showBack />

      {loading ? (
        <SkeletonCard />
      ) : settlements.length === 0 ? (
        <div className="text-center py-12 text-text-muted">
          <CheckCircle size={48} className="mx-auto mb-3 text-brand opacity-30" />
          <p>No settlements recorded yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {settlements.map(s => {
            const status = s.status || 'confirmed';
            const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.confirmed;
            const isCreditor = s.toUserId?._id === user?._id || s.toUserId === user?._id;

            return (
              <div key={s._id} className="bg-bg-surface rounded-xl border border-border overflow-hidden">
                <div className="flex items-center justify-between p-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium text-text-primary">{s.fromUserId?.name}</span>
                      <span className="text-text-muted">→</span>
                      <span className="font-medium text-brand">{s.toUserId?.name}</span>
                    </div>
                    <p className="text-xs text-text-muted mt-0.5">{formatDate(s.completedAt)}</p>
                    {s.notes && (
                      <p className="text-xs text-text-muted mt-0.5 italic">"{s.notes}"</p>
                    )}
                    {status === 'disputed' && s.disputeReason && (
                      <p className="text-xs text-negative mt-1">Dispute: {s.disputeReason}</p>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <p className="font-semibold text-text-primary" style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {formatCurrency(s.amountPaise)}
                    </p>
                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.classes}`}>
                      {cfg.icon} {cfg.label}
                    </span>
                  </div>
                </div>

                {/* Creditor action bar — only show for pending settlements */}
                {status === 'pending' && isCreditor && (
                  <div className="flex items-center gap-2 px-4 py-3 border-t border-border bg-yellow-400/5">
                    <p className="text-xs text-yellow-400 flex-1">
                      {s.fromUserId?.name} says they paid you. Did you receive it?
                    </p>
                    <button
                      onClick={() => handleConfirm(s._id)}
                      className="flex items-center gap-1.5 text-xs bg-brand text-white px-3 py-1.5 rounded-lg hover:bg-brand/90 transition-colors font-medium">
                      <ThumbsUp size={12} /> Received
                    </button>
                    <button
                      onClick={() => handleDispute(s._id)}
                      className="flex items-center gap-1.5 text-xs border border-negative/40 text-negative px-3 py-1.5 rounded-lg hover:bg-negative/10 transition-colors font-medium">
                      <AlertTriangle size={12} /> Dispute
                    </button>
                  </div>
                )}

                {status === 'pending' && !isCreditor && (
                  <div className="px-4 py-2.5 border-t border-border bg-yellow-400/5">
                    <p className="text-xs text-yellow-400">
                      Waiting for {s.toUserId?.name} to confirm receipt...
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
