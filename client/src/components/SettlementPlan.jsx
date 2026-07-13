import React, { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { formatCurrency } from '../utils/helpers';
import Button from './ui/Button';
import { expensesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function SettlementPlan({ transactions, groupId, onSettled }) {
  const { user } = useAuth();
  const [settling, setSettling] = useState(null);
  const [pendingSettlements, setPendingSettlements] = useState([]);

  useEffect(() => {
    if (!groupId) return;
    expensesAPI.getPendingSettlements(groupId)
      .then(res => setPendingSettlements(res.data.data.settlements || []))
      .catch(() => {});
  }, [groupId, transactions]);

  const handleSettle = async (tx) => {
    setSettling(`${tx.fromUserId}-${tx.toUserId}`);
    try {
      await expensesAPI.settleDebt({ fromUserId: tx.fromUserId, toUserId: tx.toUserId, amountPaise: tx.amountPaise, groupId });
      // Socket event 'settlement:pending' triggers fetchAll() + toast in GroupPage
    } catch { toast.error('Failed to record payment.'); }
    finally { setSettling(null); }
  };

  const handleConfirm = async (settlementId) => {
    try {
      await expensesAPI.confirmSettlement(settlementId);
      // Socket event 'settlement:completed' triggers fetchAll() in GroupPage
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to confirm.'); }
  };

  const handleDispute = async (settlementId) => {
    try {
      await expensesAPI.disputeSettlement(settlementId, 'Payment not received.');
      // Socket event 'settlement:disputed' triggers fetchAll() in GroupPage
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to dispute.'); }
  };

  const hasPending = pendingSettlements.length > 0;

  if (!transactions?.length && !hasPending) {
    return (
      <div className="text-center py-8">
        <div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center mx-auto mb-3">
          <CheckCircle className="text-brand" size={32} />
        </div>
        <p className="font-semibold text-text-primary">All settled up!</p>
        <p className="text-text-muted text-sm mt-1">No pending debts in this group.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Pending settlements — awaiting creditor confirmation */}
      {hasPending && (
        <div className="space-y-2">
          <p className="text-xs font-semibold text-yellow-500 uppercase tracking-wide flex items-center gap-1.5">
            <Clock size={12} /> Awaiting Confirmation
          </p>
          {pendingSettlements.map(s => {
            const isCreditor = s.toUserId?._id === user?._id || s.toUserId === user?._id;
            const debtorName = s.fromUserId?.name || 'Someone';
            const creditorName = s.toUserId?.name || 'You';
            return (
              <div key={s._id} className="flex items-center justify-between p-4 bg-yellow-500/5 rounded-xl border border-yellow-500/20">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-text-primary">{debtorName}</span>
                    <ArrowRight size={14} className="text-text-muted shrink-0" />
                    <span className="font-medium text-brand">{creditorName}</span>
                  </div>
                  <p className="text-xs text-yellow-500 mt-0.5">
                    {isCreditor ? 'Debtor says they paid — confirm receipt?' : 'Waiting for recipient to confirm...'}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-semibold text-text-primary text-sm">{formatCurrency(s.amountPaise)}</span>
                  {isCreditor ? (
                    <div className="flex gap-1">
                      <button onClick={() => handleConfirm(s._id)}
                        className="text-xs bg-brand text-white px-3 py-1.5 rounded-lg hover:bg-brand/90 transition-colors font-medium">
                        Received ✓
                      </button>
                      <button onClick={() => handleDispute(s._id)}
                        className="text-xs border border-negative/40 text-negative px-3 py-1.5 rounded-lg hover:bg-negative/10 transition-colors font-medium">
                        Dispute
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-yellow-500 flex items-center gap-1"><Clock size={12} /> Pending</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Outstanding transactions */}
      {transactions?.length > 0 && (
        <div className="space-y-2">
          {hasPending && <p className="text-xs font-semibold text-text-muted uppercase tracking-wide">Outstanding Debts</p>}
          {transactions.map((tx, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-bg-elevated rounded-xl border border-border">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-medium text-text-primary text-sm truncate">{tx.fromName}</span>
                  <ArrowRight size={16} className="text-text-muted shrink-0" />
                  <span className="font-medium text-brand text-sm truncate">{tx.toName}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <span className="font-semibold text-text-primary" style={{ fontVariantNumeric: 'tabular-nums' }}>
                  {formatCurrency(tx.amountPaise)}
                </span>
                {/* Only the debtor (fromUser) can mark as paid */}
                {tx.fromUserId === user?._id ? (
                  <Button size="sm" onClick={() => handleSettle(tx)} loading={settling === `${tx.fromUserId}-${tx.toUserId}`}>
                    Mark Paid
                  </Button>
                ) : (
                  <span className="text-xs text-text-muted px-3 py-1.5 border border-border rounded-lg">Awaiting payer</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
