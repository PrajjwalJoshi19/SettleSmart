import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function Navbar({ title, showBack = false }) {
  const navigate = useNavigate();
  return (
    <div className="flex items-center gap-3 mb-6">
      {showBack && (
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl hover:bg-bg-elevated text-text-muted hover:text-text-primary transition-colors">
          <ArrowLeft size={20} />
        </button>
      )}
      <h1 className="text-2xl font-semibold text-text-primary">{title}</h1>
    </div>
  );
}
