import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, UserPlus, CheckCircle } from 'lucide-react';
import { groupsAPI, expensesAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../hooks/useSocket';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import ExpenseCard from '../components/ExpenseCard';
import BalanceCard from '../components/BalanceCard';
import SettlementPlan from '../components/SettlementPlan';
import { CategoryPieChart, MemberBarChart, MonthlyLineChart } from '../components/BalanceChart';
import Navbar from '../components/layout/Navbar';
import { SkeletonCard } from '../components/ui/Skeleton';
import { formatCurrency } from '../utils/helpers';
import { getCategoryIcon, getCategoryColor } from '../utils/helpers';
import toast from 'react-hot-toast';

export default function GroupPage() {
  const { groupId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { on } = useSocket(groupId);

  const [group, setGroup] = useState(null);
  const [members, setMembers] = useState([]);
  const [userRole, setUserRole] = useState('member');
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState([]);
  const [settlementPlan, setSettlementPlan] = useState({ transactions: [] });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('expenses');
  const [showAddMember, setShowAddMember] = useState(false);
  const [addEmail, setAddEmail] = useState('');
  const [addingMember, setAddingMember] = useState(false);

  const fetchAll = useCallback(async () => {
    try {
      const [groupRes, expRes, balRes, planRes, statsRes] = await Promise.all([
        groupsAPI.getGroup(groupId),
        expensesAPI.getExpenses(groupId),
        expensesAPI.getBalances(groupId),
        expensesAPI.getSettlementPlan(groupId),
        expensesAPI.getStats(groupId),
      ]);
      setGroup(groupRes.data.data.group);
      setMembers(groupRes.data.data.members);
      setUserRole(groupRes.data.data.userRole);
      setExpenses(expRes.data.data.expenses);
      setBalances(balRes.data.data.balances);
      setSettlementPlan(planRes.data.data);
      setStats(statsRes.data.data);
    } catch { toast.error('Failed to load group data.'); }
    finally { setLoading(false); }
  }, [groupId]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  // Socket.io real-time updates
  useEffect(() => {
    const offNew = on('expense:new', () => { fetchAll(); toast('New expense added!', { icon: '💸' }); });
    const offUpdated = on('expense:updated', () => { fetchAll(); });
    const offSettled = on('settlement:completed', () => { fetchAll(); toast('Settlement confirmed! Balances updated.', { icon: '✅' }); });
    const offPending = on('settlement:pending', () => { fetchAll(); toast('Payment marked — awaiting confirmation.', { icon: '⏳' }); });
    const offDisputed = on('settlement:disputed', () => { fetchAll(); toast.error('Settlement disputed — debt restored.'); });
    const offMember = on('membership:changed', () => { fetchAll(); });
    return () => { offNew?.(); offUpdated?.(); offSettled?.(); offPending?.(); offDisputed?.(); offMember?.(); };
  }, [on, fetchAll]);

  const handleVoidExpense = async (expenseId) => {
    try { await expensesAPI.voidExpense(expenseId); toast.success('Expense voided.'); fetchAll(); }
    catch (err) { toast.error(err.response?.data?.message || 'Failed to void expense.'); }
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    if (!addEmail.trim()) return;
    setAddingMember(true);
    try {
      await groupsAPI.addMember(groupId, addEmail);
      toast.success('Member added!');
      setAddEmail('');
      setShowAddMember(false);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add member.'); }
    finally { setAddingMember(false); }
  };

  if (loading) return <div className="space-y-4">{[1,2,3].map(i => <SkeletonCard key={i} />)}</div>;

  const tabs = [
    { id: 'expenses', label: 'Expenses' },
    { id: 'balances', label: 'Balances' },
    { id: 'settlement', label: 'Settle Up' },
    { id: 'analytics', label: 'Analytics' },
  ];

  // Total group spend
  const totalSpend = stats?.totalSpend || 0;

  return (
    <div className="space-y-6 page-enter">
      <Navbar title={group?.name || 'Group'} showBack />

      {/* Group header card */}
      <div className="bg-bg-surface rounded-2xl p-6 border border-border">
        <div className="flex items-center justify-between">
          <div className="space-y-3">
            <div>
              <p className="text-text-muted text-sm">{members.length} members · {group?.currency}</p>
              {totalSpend > 0 && (
                <p className="text-text-secondary text-sm mt-0.5">
                  Total spent: <span className="text-text-primary font-semibold">{formatCurrency(totalSpend)}</span>
                </p>
              )}
            </div>
            <div className="flex -space-x-2">
              {members.slice(0, 7).map(m => (
                <div key={m._id} title={m.name}
                  className="w-8 h-8 rounded-full bg-brand/20 border-2 border-bg-surface flex items-center justify-center text-xs text-brand font-semibold">
                  {m.name?.[0]?.toUpperCase()}
                </div>
              ))}
              {members.length > 7 && (
                <div className="w-8 h-8 rounded-full bg-bg-card border-2 border-bg-surface flex items-center justify-center text-xs text-text-muted">
                  +{members.length - 7}
                </div>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            {userRole === 'admin' && (
              <Button variant="secondary" size="sm" onClick={() => setShowAddMember(true)}>
                <UserPlus size={14} /> Add Member
              </Button>
            )}
            <Button size="sm" onClick={() => navigate(`/groups/${groupId}/add-expense`)}>
              <Plus size={14} /> Add Expense
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-bg-surface rounded-xl p-1 border border-border">
        {tabs.map(tab => (
          <button key={tab.id} onClick={() => setActiveTab(tab.id)}
            className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-all ${activeTab === tab.id ? 'bg-brand text-white shadow-sm shadow-brand/30' : 'text-text-secondary hover:text-text-primary hover:bg-bg-elevated'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="page-enter" key={activeTab}>
        {activeTab === 'expenses' && (
          <div className="space-y-3">
            {expenses.length === 0 ? (
              <div className="text-center py-16 border border-border rounded-2xl bg-bg-surface">
                <p className="text-5xl mb-4">💸</p>
                <p className="font-semibold text-text-primary text-lg">No expenses yet</p>
                <p className="text-text-muted text-sm mt-1 mb-5">Add the first expense for this group</p>
                <Button onClick={() => navigate(`/groups/${groupId}/add-expense`)}><Plus size={16} /> Add First Expense</Button>
              </div>
            ) : expenses.map(exp => (
              <ExpenseCard key={exp._id} expense={exp} currentUserId={user?._id} onVoid={handleVoidExpense} groupId={groupId} />
            ))}
          </div>
        )}

        {activeTab === 'balances' && (
          <div className="space-y-3">
            {balances.length === 0 ? (
              <p className="text-center text-text-muted py-8">No balance data yet.</p>
            ) : balances.map(b => (
              <BalanceCard key={b.userId} balance={b} />
            ))}
          </div>
        )}

        {activeTab === 'settlement' && (
          <div className="bg-bg-surface rounded-2xl p-6 border border-border">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-text-primary">Settlement Plan</h3>
              <Button variant="secondary" size="sm" onClick={() => navigate(`/groups/${groupId}/history`)}>
                View History
              </Button>
            </div>
            <p className="text-text-muted text-sm mb-5">Minimum transactions needed to settle all debts:</p>
            <SettlementPlan transactions={settlementPlan?.transactions} groupId={groupId} onSettled={fetchAll} />
          </div>
        )}

        {activeTab === 'analytics' && stats && (
          <div className="space-y-5">
            {/* Summary stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Spent', value: formatCurrency(stats.totalSpend || 0) },
                { label: 'Expenses', value: stats.expenseCount || 0 },
                { label: 'Avg Expense', value: formatCurrency(stats.avgExpense || 0) },
                { label: 'Members', value: members.length },
              ].map((stat, i) => (
                <div key={i} className="bg-bg-surface rounded-xl p-4 border border-border text-center">
                  <p className="text-2xl font-bold text-text-primary">{stat.value}</p>
                  <p className="text-text-muted text-xs mt-1">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="bg-bg-surface rounded-2xl p-5 border border-border">
                <h4 className="font-semibold text-text-primary text-sm mb-4">Spend by Category</h4>
                <CategoryPieChart data={stats.categoryBreakdown || []} />
                {/* Legend */}
                <div className="grid grid-cols-2 gap-2 mt-4">
                  {(stats.categoryBreakdown || []).map((d) => (
                    <div key={d._id} className="flex items-center gap-2 text-xs">
                      <span className="text-base">{getCategoryIcon(d._id)}</span>
                      <span className="text-text-secondary capitalize">{d._id}</span>
                      <span className="text-text-muted ml-auto">{formatCurrency(d.totalPaise)}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-bg-surface rounded-2xl p-5 border border-border">
                <h4 className="font-semibold text-text-primary text-sm mb-4">Spend by Member</h4>
                <MemberBarChart data={stats.memberBreakdown || []} />
              </div>
            </div>

            {stats.monthlyBreakdown?.length > 0 && (
              <div className="bg-bg-surface rounded-2xl p-5 border border-border">
                <h4 className="font-semibold text-text-primary text-sm mb-4">Monthly Trend</h4>
                <MonthlyLineChart data={stats.monthlyBreakdown} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Add Member Modal */}
      <Modal isOpen={showAddMember} onClose={() => setShowAddMember(false)} title="Add Member">
        <form onSubmit={handleAddMember} className="space-y-4">
          <Input id="member-email" label="Email Address" type="email" placeholder="friend@example.com" value={addEmail} onChange={e => setAddEmail(e.target.value)} required />
          <div className="flex gap-3">
            <Button type="button" variant="secondary" onClick={() => setShowAddMember(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={addingMember} className="flex-1">Add Member</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
