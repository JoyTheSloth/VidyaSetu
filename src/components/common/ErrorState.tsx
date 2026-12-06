import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<Props> = ({
  title = 'Unable to load data',
  message = 'Something went wrong while fetching this information. Please try again.',
  onRetry,
}) => (
  <div className="flex flex-col items-center justify-center text-center py-16 px-6 rounded-xl border border-rose-200 bg-rose-50/50">
    <div className="w-12 h-12 rounded-full bg-rose-100 flex items-center justify-center mb-3">
      <AlertTriangle className="w-6 h-6 text-rose-500" />
    </div>
    <h3 className="font-bold text-sm text-[#6B1D2F] m-0">{title}</h3>
    <p className="text-xs text-[#687789] mt-1 max-w-sm">{message}</p>
    {onRetry && (
      <button
        onClick={onRetry}
        className="mt-4 inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-rose-200 text-rose-700 hover:bg-rose-50 rounded-lg text-xs font-semibold cursor-pointer transition-colors"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        Retry
      </button>
    )}
  </div>
);

export const LoadingState: React.FC<{ label?: string }> = ({ label = 'Loading…' }) => (
  <div className="flex items-center justify-center gap-2 py-16 text-slate-400 text-sm">
    <RefreshCw className="w-4 h-4 animate-spin" />
    {label}
  </div>
);
