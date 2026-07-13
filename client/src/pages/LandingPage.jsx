import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  ArrowRight, Zap, Shield, Users, BarChart3,
  CheckCircle, TrendingDown, Smartphone, Lock
} from 'lucide-react';

const FEATURES = [
  {
    icon: <TrendingDown size={24} />,
    title: 'Debt Simplification',
    desc: 'Our MaxHeap algorithm finds the absolute minimum number of transactions to settle all debts — mathematically guaranteed.',
    color: '#10B981',
  },
  {
    icon: <Zap size={24} />,
    title: 'Real-Time Updates',
    desc: 'Socket.io powered live sync. When a friend adds an expense, your screen updates instantly — no refresh needed.',
    color: '#6366F1',
  },
  {
    icon: <Users size={24} />,
    title: 'Flexible Splits',
    desc: 'Equal, percentage, exact, or multi-payer splits. Even handle expenses where multiple people paid different amounts.',
    color: '#F59E0B',
  },
  {
    icon: <Shield size={24} />,
    title: 'Settlement Verification',
    desc: 'Two-stage payment confirmation. Both parties must agree before a debt is cleared — no more "I said I paid!"',
    color: '#EC4899',
  },
  {
    icon: <BarChart3 size={24} />,
    title: 'Group Analytics',
    desc: 'Visualise spending by category, member, and month. Know exactly where your group\'s money goes.',
    color: '#14B8A6',
  },
  {
    icon: <Lock size={24} />,
    title: 'Secure by Default',
    desc: 'JWT authentication, bcrypt-hashed passwords, and strict group membership controls keep your data private.',
    color: '#8B5CF6',
  },
];

const HOW_IT_WORKS = [
  { step: '01', title: 'Create a Group', desc: 'Set up a group for your trip, flat, or any shared context. Invite friends by email.' },
  { step: '02', title: 'Add Expenses', desc: 'Log who paid, how much, and choose your split type. Multi-payer? No problem.' },
  { step: '03', title: 'Settle Smartly', desc: 'The algorithm calculates the minimum transactions. Mark paid, the other person confirms. Done.' },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-bg text-text-primary overflow-x-hidden">
      {/* ── Nav ── */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 py-4 border-b border-border/50 bg-bg/80 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center shadow-lg shadow-brand/30">
            <span className="text-white font-bold text-sm">S</span>
          </div>
          <span className="font-bold text-lg text-text-primary">SettleSmart</span>
        </div>
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <Link to="/dashboard"
              className="flex items-center gap-2 bg-brand text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand/90 transition-colors shadow-lg shadow-brand/30">
              Go to Dashboard <ArrowRight size={14} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="text-text-secondary hover:text-text-primary text-sm font-medium transition-colors px-3 py-2">
                Log In
              </Link>
              <Link to="/register"
                className="flex items-center gap-2 bg-brand text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-brand/90 transition-colors shadow-lg shadow-brand/30">
                Get Started <ArrowRight size={14} />
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="relative flex flex-col items-center justify-center text-center pt-40 pb-28 px-6">
        {/* Background glow blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-brand/8 rounded-full blur-3xl" />
          <div className="absolute top-1/3 left-1/4 w-64 h-64 bg-indigo-500/6 rounded-full blur-3xl" />
          <div className="absolute top-1/3 right-1/4 w-64 h-64 bg-emerald-500/6 rounded-full blur-3xl" />
        </div>

        {/* Badge */}
        <div className="relative inline-flex items-center gap-2 bg-brand/10 border border-brand/20 text-brand text-xs font-semibold px-4 py-1.5 rounded-full mb-6">
          <Zap size={12} />
          <span>Powered by real-time WebSockets & smart algorithms</span>
        </div>

        <h1 className="relative text-5xl md:text-7xl font-extrabold leading-tight tracking-tight mb-6 max-w-4xl">
          Split Smarter.<br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand via-emerald-400 to-teal-400">
            Settle Better.
          </span>
        </h1>
        <p className="relative text-text-secondary text-lg md:text-xl max-w-2xl mb-10 leading-relaxed">
          SettleSmart is the expense tracker your group actually needs. Zero confusion, zero awkwardness — just the clearest possible picture of who owes what.
        </p>

        <div className="relative flex flex-col sm:flex-row items-center gap-4">
          {isAuthenticated ? (
            <Link to="/dashboard"
              className="flex items-center gap-2 bg-brand text-white px-8 py-4 rounded-xl text-base font-semibold hover:bg-brand/90 transition-all shadow-xl shadow-brand/30 hover:shadow-brand/40 hover:-translate-y-0.5">
              Open Dashboard <ArrowRight size={18} />
            </Link>
          ) : (
            <>
              <Link to="/register"
                className="flex items-center gap-2 bg-brand text-white px-8 py-4 rounded-xl text-base font-semibold hover:bg-brand/90 transition-all shadow-xl shadow-brand/30 hover:shadow-brand/40 hover:-translate-y-0.5">
                Start for Free <ArrowRight size={18} />
              </Link>
              <Link to="/login"
                className="flex items-center gap-2 border border-border text-text-secondary px-8 py-4 rounded-xl text-base font-medium hover:text-text-primary hover:border-brand/30 transition-all">
                Sign In
              </Link>
            </>
          )}
        </div>

        {/* Social proof */}
        <div className="relative flex items-center gap-6 mt-12 text-sm text-text-muted">
          {['No credit card', 'No subscription', 'Open source'].map((t, i) => (
            <span key={i} className="flex items-center gap-1.5">
              <CheckCircle size={13} className="text-brand" /> {t}
            </span>
          ))}
        </div>
      </section>

      {/* ── How it Works ── */}
      <section className="py-20 px-6 border-t border-border/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-3">Simple by Design</p>
            <h2 className="text-3xl md:text-4xl font-bold">How SettleSmart works</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS.map((step) => (
              <div key={step.step} className="bg-bg-surface rounded-2xl p-7 border border-border relative group hover:border-brand/30 transition-colors">
                <p className="text-5xl font-black text-brand/10 mb-4">{step.step}</p>
                <h3 className="font-semibold text-text-primary text-lg mb-2">{step.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features Grid ── */}
      <section className="py-20 px-6 border-t border-border/50">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-brand text-sm font-semibold uppercase tracking-widest mb-3">Everything You Need</p>
            <h2 className="text-3xl md:text-4xl font-bold">Built for real groups</h2>
            <p className="text-text-secondary mt-4 max-w-xl mx-auto">
              From a 2-person flat to a 10-person trip — SettleSmart handles the complexity so you don't have to.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((f) => (
              <div key={f.title}
                className="bg-bg-surface rounded-2xl p-6 border border-border hover:border-brand/20 transition-all hover:-translate-y-1 group">
                <div className="w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
                  style={{ background: `${f.color}15`, color: f.color }}>
                  {f.icon}
                </div>
                <h3 className="font-semibold text-text-primary mb-2">{f.title}</h3>
                <p className="text-text-secondary text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Algorithm Callout ── */}
      <section className="py-20 px-6 border-t border-border/50">
        <div className="max-w-3xl mx-auto bg-bg-surface rounded-3xl border border-brand/20 p-10 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-brand/5 to-transparent pointer-events-none" />
          <div className="relative">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-brand/10 border border-brand/20 mb-6">
              <TrendingDown size={28} className="text-brand" />
            </div>
            <h2 className="text-3xl font-bold mb-4">Minimum transactions, <br/>maximum clarity</h2>
            <p className="text-text-secondary mb-6 leading-relaxed">
              A naive approach for <strong className="text-text-primary">N people</strong> creates up to <strong className="text-text-primary">N(N−1)/2</strong> transactions. SettleSmart's greedy MaxHeap algorithm reduces that to at most <strong className="text-text-primary">N−1</strong> — the mathematical minimum.
            </p>
            <div className="flex items-center justify-center gap-8 text-sm">
              {[['N(N-1)/2', 'Naive approach', 'text-negative'], ['N-1', 'SettleSmart', 'text-brand']].map(([val, label, color]) => (
                <div key={label} className="text-center">
                  <p className={`text-3xl font-black ${color} mb-1`}>{val}</p>
                  <p className="text-text-muted">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="py-24 px-6 border-t border-border/50 text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-4xl font-bold mb-4">Ready to settle up?</h2>
          <p className="text-text-secondary mb-10">
            Join SettleSmart today. It's free, it's fast, and it will save your friendships.
          </p>
          {isAuthenticated ? (
            <Link to="/dashboard"
              className="inline-flex items-center gap-2 bg-brand text-white px-10 py-4 rounded-xl text-lg font-semibold hover:bg-brand/90 transition-all shadow-xl shadow-brand/30">
              Open Dashboard <ArrowRight size={20} />
            </Link>
          ) : (
            <Link to="/register"
              className="inline-flex items-center gap-2 bg-brand text-white px-10 py-4 rounded-xl text-lg font-semibold hover:bg-brand/90 transition-all shadow-xl shadow-brand/30 hover:-translate-y-0.5">
              Create Free Account <ArrowRight size={20} />
            </Link>
          )}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="border-t border-border/50 py-8 px-6 text-center text-text-muted text-sm">
        <p>Built by <span className="text-text-secondary font-medium">Prajjwal Joshi</span> · NSUT Delhi · BTech CSE 2023–2027</p>
      </footer>
    </div>
  );
}
