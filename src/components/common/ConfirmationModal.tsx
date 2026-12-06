import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface Props {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onCancel: () => void;
  tone?: 'danger' | 'primary';
}

export const ConfirmationModal: React.FC<Props> = ({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  onConfirm,
  onCancel,
  tone = 'primary',
}) => {
  if (!isOpen) return null;
  const confirmClass =
    tone === 'danger'
      ? 'bg-rose-600 hover:bg-rose-700 text-white'
      : 'bg-[#159D96] hover:bg-[#11847e] text-white';
  return (
    <div className="fixed inset-0 z-[90] bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-md border border-[#E3EAF0] overflow-hidden">
        <div className="p-5 border-b border-[#E3EAF0] flex items-center justify-between bg-[#F7F9FC]">
          <div className="flex items-center gap-2">
            <AlertTriangle className={`w-5 h-5 ${tone === 'danger' ? 'text-rose-500' : 'text-[#159D96]'}`} />
            <h3 className="font-bold text-base text-[#6B1D2F] m-0">{title}</h3>
          </div>
          <button onClick={onCancel} className="text-slate-400 hover:text-slate-600 cursor-pointer" aria-label="Close">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-5">
          <p className="text-sm text-[#687789] leading-relaxed m-0">{message}</p>
          <div className="flex justify-end gap-3 pt-4 mt-4 border-t border-[#E3EAF0]">
            <button
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer"
            >
              {cancelLabel}
            </button>
            <button
              onClick={onConfirm}
              className={`px-4 py-2 text-sm font-semibold rounded-lg cursor-pointer transition-colors ${confirmClass}`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
