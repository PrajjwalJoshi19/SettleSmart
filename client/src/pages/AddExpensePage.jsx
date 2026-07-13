import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { groupsAPI, expensesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Navbar from '../components/layout/Navbar';
import AnomalyWarningModal from '../components/AnomalyWarningModal';
import { formatCurrency } from '../utils/helpers';
import toast from 'react-hot-toast';

const CATEGORIES = ['food', 'travel', 'rent', 'utilities', 'entertainment', 'other'];

export default function AddExpensePage() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [multiPayer, setMultiPayer] = useState(false);

  const [form, setForm] = useState({
    title: '',
    amountRupees: '',
    category: 'other',
    splitType: 'equal',
    paidByUserId: '',
    payers: {},        // { userId: amountRupees } for multi-payer mode
    participants: [],
    percentages: {},
    exactAmounts: {},
    notes: '',
  });

  const [anomalyData, setAnomalyData] = useState(null);
  const [showAnomalyModal, setShowAnomalyModal] = useState(false);
  const [checkingAnomaly, setCheckingAnomaly] = useState(false);

  useEffect(() => {
    groupsAPI.getGroup(groupId).then(res => {
      const mems = res.data.data.members;
      setMembers(mems);
      const payersInit = {};
      mems.forEach(m => { payersInit[m._id] = ''; });
      setForm(f => ({
        ...f,
        paidByUserId: user?._id || '',
        participants: mems.map(m => m._id),
        payers: payersInit,
      }));
    }).catch(() => toast.error('Failed to load group members.'));
  }, [groupId, user]);

  const checkAnomaly = useCallback(async () => {
    if (!form.amountRupees || isNaN(parseFloat(form.amountRupees))) return null;
    setCheckingAnomaly(true);
    try {
      const res = await expensesAPI.checkAnomaly({
        groupId,
        category: form.category,
        amount: form.amountRupees,
      });
      setAnomalyData(res.data.data);
      return res.data.data;
    } catch { return null; }
    finally { setCheckingAnomaly(false); }
  }, [form.amountRupees, form.category, groupId]);

  const buildPayload = () => {
    const amountPaise = Math.round(parseFloat(form.amountRupees) * 100);
    const payload = {
      title: form.title,
      amount: form.amountRupees,
      category: form.category,
      splitType: form.splitType,
      groupId,
      notes: form.notes,
    };

    if (multiPayer) {
      payload.payers = members
        .filter(m => parseFloat(form.payers[m._id] || 0) > 0)
        .map(m => ({ userId: m._id, amountPaise: Math.round(parseFloat(form.payers[m._id]) * 100) }));
    } else {
      payload.paidBy = form.paidByUserId;
    }

    if (form.splitType === 'equal') {
      payload.splitData = form.participants.map(id => ({ userId: id }));
    } else if (form.splitType === 'percentage') {
      payload.splitData = form.participants.map(id => ({ userId: id, percentage: form.percentages[id] || 0 }));
    } else if (form.splitType === 'exact') {
      payload.splitData = form.participants.map(id => ({ userId: id, amountPaise: form.exactAmounts[id] || 0 }));
    }
    return { payload, amountPaise };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { payload, amountPaise } = buildPayload();
    if (!amountPaise || amountPaise <= 0) { toast.error('Enter a valid amount.'); return; }

    if (multiPayer) {
      const payerSum = (payload.payers || []).reduce((s, p) => s + p.amountPaise, 0);
      if (Math.abs(payerSum - amountPaise) > 1) {
        toast.error(`Payer contributions (₹${payerSum / 100}) must sum to total (₹${amountPaise / 100}).`);
        return;
      }
    } else if (!form.paidByUserId) {
      toast.error('Select who paid.'); return;
    }
    if (form.participants.length === 0) { toast.error('Select at least one participant.'); return; }

    const anomaly = await checkAnomaly();
    if (anomaly?.is_anomaly) { setShowAnomalyModal(true); return; }
    await doSubmit(payload);
  };

  const doSubmit = async (payload) => {
    setLoading(true);
    try {
      await expensesAPI.createExpense(payload || buildPayload().payload);
      toast.success('Expense added!');
      navigate(`/groups/${groupId}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add expense.');
    } finally { setLoading(false); }
  };

  const toggleParticipant = (userId) => {
    setForm(f => ({
      ...f,
      participants: f.participants.includes(userId)
        ? f.participants.filter(id => id !== userId)
        : [...f.participants, userId],
    }));
  };

  const amountPaise = Math.round(parseFloat(form.amountRupees || 0) * 100);
  const equalShare = form.participants.length > 0 ? amountPaise / form.participants.length : 0;

  // Multi-payer sum for validation display
  const payerSum = multiPayer
    ? members.reduce((s, m) => s + (parseFloat(form.payers[m._id] || 0) * 100), 0)
    : 0;
  const payerRemainder = amountPaise - payerSum;

  return (
    <div className="max-w-2xl mx-auto space-y-6 page-enter">
      <Navbar title="Add Expense" showBack />

      <div className="bg-bg-surface rounded-2xl border border-border p-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Title */}
          <Input id="expense-title" label="Description" placeholder="e.g. Dinner at Taj" value={form.title}
            onChange={e => setForm(f => ({ ...f, title: e.target.value }))} required />

          {/* Amount */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">Amount (₹)</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted font-medium">₹</span>
              <input
                id="expense-amount" type="number" step="0.01" min="0.01" placeholder="0.00"
                value={form.amountRupees}
                onChange={e => setForm(f => ({ ...f, amountRupees: e.target.value }))}
                required
                className="w-full pl-8 pr-4 py-2.5 rounded-lg bg-bg-elevated border border-border text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand transition-colors text-lg font-semibold"
              />
            </div>
            {form.participants.length > 0 && amountPaise > 0 && form.splitType === 'equal' && (
              <p className="text-xs text-text-muted">
                Equal split: <span className="text-brand font-medium">{formatCurrency(equalShare)}</span> each
              </p>
            )}
          </div>

          {/* Category */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">Category</label>
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map(cat => {
                const icons = { food: '🍽️', travel: '✈️', rent: '🏠', utilities: '💡', entertainment: '🎬', other: '📦' };
                return (
                  <button key={cat} type="button" onClick={() => setForm(f => ({ ...f, category: cat }))}
                    className={`py-2 px-3 rounded-xl text-sm font-medium transition-all flex items-center gap-2 justify-center ${form.category === cat ? 'bg-brand/10 text-brand border border-brand/30' : 'bg-bg-elevated text-text-secondary border border-border hover:border-brand/20'}`}>
                    <span>{icons[cat]}</span> {cat.charAt(0).toUpperCase() + cat.slice(1)}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Split Type */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-text-secondary">Split Type</label>
            <div className="grid grid-cols-3 gap-2">
              {['equal', 'percentage', 'exact'].map(type => (
                <button key={type} type="button" onClick={() => setForm(f => ({ ...f, splitType: type }))}
                  className={`py-2 px-3 rounded-xl text-sm font-medium transition-all ${form.splitType === type ? 'bg-brand/10 text-brand border border-brand/30' : 'bg-bg-elevated text-text-secondary border border-border hover:border-brand/20'}`}>
                  {type.charAt(0).toUpperCase() + type.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Who Paid */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-text-secondary">Who Paid</label>
              <button type="button"
                onClick={() => setMultiPayer(p => !p)}
                className={`text-xs px-3 py-1 rounded-lg border transition-colors ${multiPayer ? 'border-brand/30 bg-brand/10 text-brand' : 'border-border text-text-muted hover:text-text-primary'}`}>
                {multiPayer ? '✓ Multiple payers' : '+ Multiple payers'}
              </button>
            </div>

            {!multiPayer ? (
              <select id="paid-by" value={form.paidByUserId}
                onChange={e => setForm(f => ({ ...f, paidByUserId: e.target.value }))}
                className="w-full px-4 py-2.5 rounded-lg bg-bg-elevated border border-border text-text-primary focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand transition-colors">
                <option value="">Select payer</option>
                {members.map(m => (
                  <option key={m._id} value={m._id}>{m._id === user?._id ? `${m.name} (You)` : m.name}</option>
                ))}
              </select>
            ) : (
              <div className="space-y-2">
                <p className="text-xs text-text-muted">Enter how much each person contributed toward the total bill.</p>
                {members.map(m => (
                  <div key={m._id} className="flex items-center gap-3 p-3 rounded-xl bg-bg-elevated border border-border">
                    <span className="text-sm text-text-primary flex-1">{m._id === user?._id ? `${m.name} (You)` : m.name}</span>
                    <div className="relative w-28">
                      <span className="absolute left-2 top-1/2 -translate-y-1/2 text-text-muted text-xs">₹</span>
                      <input type="number" min="0" step="0.01" placeholder="0"
                        value={form.payers[m._id] || ''}
                        onChange={e => setForm(f => ({ ...f, payers: { ...f.payers, [m._id]: e.target.value } }))}
                        className="w-full pl-5 pr-2 py-1.5 rounded-lg bg-bg border border-border text-text-primary text-sm text-right focus:outline-none focus:ring-1 focus:ring-brand/50" />
                    </div>
                  </div>
                ))}
                {amountPaise > 0 && (
                  <p className={`text-xs ${Math.abs(payerRemainder) <= 1 ? 'text-brand' : 'text-yellow-500'}`}>
                    {Math.abs(payerRemainder) <= 1
                      ? '✓ Contributions match total'
                      : `Remaining: ₹${(payerRemainder / 100).toFixed(2)} unaccounted`}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Split Between */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-text-secondary">Split Between</label>
            <div className="space-y-2">
              {members.map(m => {
                const isSelected = form.participants.includes(m._id);
                return (
                  <div key={m._id} className={`flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer ${isSelected ? 'border-brand/30 bg-brand/5' : 'border-border bg-bg-elevated'}`}
                    onClick={() => toggleParticipant(m._id)}>
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? 'border-brand bg-brand' : 'border-text-muted'}`}>
                        {isSelected && <span className="text-white text-xs">✓</span>}
                      </div>
                      <span className="text-sm text-text-primary">{m.name}{m._id === user?._id ? ' (You)' : ''}</span>
                    </div>
                    {isSelected && form.splitType === 'equal' && amountPaise > 0 && (
                      <span className="text-xs text-brand font-medium">{formatCurrency(equalShare)}</span>
                    )}
                    {isSelected && form.splitType === 'percentage' && (
                      <input type="number" min="0" max="100" placeholder="0"
                        value={form.percentages[m._id] || ''}
                        onClick={e => e.stopPropagation()}
                        onChange={e => setForm(f => ({ ...f, percentages: { ...f.percentages, [m._id]: parseFloat(e.target.value) } }))}
                        className="w-20 px-2 py-1 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs text-right focus:outline-none focus:ring-1 focus:ring-brand/50" />
                    )}
                    {isSelected && form.splitType === 'exact' && (
                      <input type="number" min="0" step="0.01" placeholder="₹0"
                        value={form.exactAmounts[m._id] ? form.exactAmounts[m._id] / 100 : ''}
                        onClick={e => e.stopPropagation()}
                        onChange={e => setForm(f => ({ ...f, exactAmounts: { ...f.exactAmounts, [m._id]: Math.round(parseFloat(e.target.value) * 100) } }))}
                        className="w-24 px-2 py-1 rounded-lg bg-bg-elevated border border-border text-text-primary text-xs text-right focus:outline-none focus:ring-1 focus:ring-brand/50" />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-text-secondary">Notes (optional)</label>
            <textarea id="expense-notes" rows={2} placeholder="Any additional notes..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              className="w-full px-4 py-2.5 rounded-lg bg-bg-elevated border border-border text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand transition-colors resize-none" />
          </div>

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => navigate(-1)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={loading || checkingAnomaly} className="flex-1" size="lg">Add Expense</Button>
          </div>
        </form>
      </div>

      <AnomalyWarningModal
        isOpen={showAnomalyModal}
        onClose={() => setShowAnomalyModal(false)}
        onProceed={() => { setShowAnomalyModal(false); doSubmit(); }}
        anomalyData={anomalyData}
        expenseTitle={form.title}
      />
    </div>
  );
}
