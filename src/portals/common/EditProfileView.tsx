import React, { useState } from 'react';
import { User, Mail, Camera, Save, CheckCircle2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

interface EditProfileViewProps {
  onBack?: () => void;
}

export const EditProfileView: React.FC<EditProfileViewProps> = ({ onBack }) => {
  const { currentUser, showToast } = useApp();
  const [name, setName] = useState(currentUser.name || '');
  const [email, setEmail] = useState(currentUser.email || 'user@bhaktivedanta.edu');
  const [phone, setPhone] = useState('+91 98765 43210');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    showToast('Profile updated successfully!', 'success');
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight m-0">
          Profile &amp; Account Settings
        </h2>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Manage your personal details, institutional contact info, and profile photograph.
        </p>
      </div>

      <form onSubmit={handleSave} className="bg-white dark:bg-[#1A1114] border border-rose-100/80 dark:border-[#2E1A20] rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        {/* Avatar Row */}
        <div className="flex flex-col sm:flex-row items-center gap-5 pb-6 border-b border-rose-100/60 dark:border-white/10">
          <div className="relative">
            <img
              src={currentUser.avatarUrl || '/assets/anoop_avatar.jpg'}
              alt={name}
              className="w-24 h-24 rounded-3xl object-cover border-2 border-[#6B1D2F]/20 shadow-sm"
            />
            <span className="absolute -bottom-1 -right-1 w-8 h-8 rounded-xl bg-[#6B1D2F] text-white flex items-center justify-center shadow-md">
              <Camera className="w-4 h-4" />
            </span>
          </div>
          <div className="text-center sm:text-left">
            <div className="text-lg font-black text-slate-900 dark:text-white">{name || currentUser.name}</div>
            <div className="text-xs font-bold text-[#6B1D2F] dark:text-rose-400 uppercase tracking-wider mt-0.5">
              {currentUser.role}
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Institutional ID verified by Bhaktivedanta Institute Mission School
            </p>
          </div>
        </div>

        {/* Form Fields */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-[#6B1D2F]" />
              <span>Full Name</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F5] dark:bg-white/5 border border-rose-100 dark:border-[#2E1A20] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6B1D2F]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-[#6B1D2F]" />
              <span>Institutional Email</span>
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F5] dark:bg-white/5 border border-rose-100 dark:border-[#2E1A20] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6B1D2F]"
            />
          </div>

          <div className="space-y-1.5 sm:col-span-2">
            <label className="text-xs font-bold text-slate-700 dark:text-slate-300">
              Contact Phone
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#FAF7F5] dark:bg-white/5 border border-rose-100 dark:border-[#2E1A20] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#6B1D2F]"
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl border border-rose-200 dark:border-[#2E1A20] text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-white/5 transition-colors cursor-pointer"
            >
              Back
            </button>
          )}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-xl bg-[#6B1D2F] hover:bg-[#541524] text-white text-xs font-bold shadow-sm flex items-center gap-2 transition-colors cursor-pointer"
          >
            {saved ? <CheckCircle2 className="w-4 h-4" /> : <Save className="w-4 h-4" />}
            <span>{saved ? 'Saved!' : 'Save Changes'}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

