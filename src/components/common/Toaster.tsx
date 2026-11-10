import React from 'react';
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const config = {
  success: { icon: CheckCircle2, ring: 'border-emerald-200', bg: 'bg-emerald-50', text: 'text-emerald-800', iconColor: 'text-emerald-600' },
  error: { icon: AlertTriangle, ring: 'border-rose-200', bg: 'bg-rose-50', text: 'text-rose-800', iconColor: 'text-rose-600' },
  info: { icon: Info, ring: 'border-sky-200', bg: 'bg-sky-50', text: 'text-sky-800', iconColor: 'text-sky-600' },
};

export const Toaster: React.FC = () => {
  const { toast } = useApp();
  if (!toast) return null;
  const c = config[toast.type];
  const Icon = c.icon;
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] md:bottom-8 md:left-auto md:right-6 md:translate-x-0 pointer-events-none">
      <div className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-lg ${c.bg} ${c.ring} ${c.text} max-w-sm animate-in slide-in-from-bottom-2 duration-200`}>
        <Icon className={`w-5 h-5 shrink-0 ${c.iconColor}`} />
        <span className="text-sm font-semibold leading-tight">{toast.message}</span>
      </div>
    </div>
  );
};
