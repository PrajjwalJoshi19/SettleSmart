import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Users, ArrowRight, Wallet } from 'lucide-react';
import { groupsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Input from '../components/ui/Input';
import { SkeletonCard } from '../components/ui/Skeleton';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newGroup, setNewGroup] = useState({ name: '', description: '' });
  const [creating, setCreating] = useState(false);

  useEffect(() => { fetchGroups(); }, []);

  const fetchGroups = async () => {
    setLoading(true);
    try {
      const res = await groupsAPI.getMyGroups();
      setGroups(res.data.data.groups || []);
    } catch { toast.error('Failed to load groups.'); }
    finally { setLoading(false); }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newGroup.name.trim()) { toast.error('Group name is required.'); return; }
    setCreating(true);
    try {
      await groupsAPI.createGroup(newGroup);
      toast.success('Group created!');
      setShowCreateModal(false);
      setNewGroup({ name: '', description: '' });
      fetchGroups();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to create group.'); }
    finally { setCreating(false); }
  };

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <div className="space-y-8 page-enter">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">{greeting}, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="text-text-secondary mt-1">Manage your group expenses</p>
        </div>
        <Button onClick={() => setShowCreateModal(true)}>
          <Plus size={16} /> New Group
        </Button>
      </div>

      {/* Groups grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3].map(i => <SkeletonCard key={i} />)}
        </div>
      ) : groups.length === 0 ? (
        <div className="text-center py-20">
          <div className="w-24 h-24 rounded-3xl bg-bg-elevated flex items-center justify-center mx-auto mb-5 border border-border">
            <Wallet size={40} className="text-text-muted" />
          </div>
          <p className="text-text-primary font-semibold text-xl">No groups yet</p>
          <p className="text-text-muted mt-2 mb-6 text-sm">Create your first group to start splitting expenses with friends</p>
          <Button onClick={() => setShowCreateModal(true)} size="lg">
            <Plus size={18} /> Create Your First Group
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groups.map(group => (
            <button key={group._id} onClick={() => navigate(`/groups/${group._id}`)}
              className="text-left bg-bg-surface rounded-2xl p-6 border border-border hover:border-brand/40 hover:shadow-lg hover:shadow-brand/5 transition-all group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-brand/10 flex items-center justify-center">
                  <Users className="text-brand" size={24} />
                </div>
                <ArrowRight size={18} className="text-text-muted group-hover:text-brand group-hover:translate-x-0.5 transition-all" />
              </div>
              <h3 className="font-semibold text-text-primary text-lg">{group.name}</h3>
              {group.description && <p className="text-text-muted text-sm mt-1">{group.description}</p>}
              <p className="text-xs text-text-muted mt-3 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-brand inline-block" />
                {group.currency} · {group.userRole}
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Create Group Modal */}
      <Modal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} title="Create New Group">
        <form onSubmit={handleCreate} className="space-y-4">
          <Input id="group-name" label="Group Name" placeholder="e.g. Goa Trip 2024" value={newGroup.name} onChange={e => setNewGroup(g => ({ ...g, name: e.target.value }))} required />
          <Input id="group-desc" label="Description (optional)" placeholder="A short description" value={newGroup.description} onChange={e => setNewGroup(g => ({ ...g, description: e.target.value }))} />
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)} className="flex-1">Cancel</Button>
            <Button type="submit" loading={creating} className="flex-1">Create Group</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
