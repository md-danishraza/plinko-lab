// components/ui/Toast.tsx - Create a simple toast component
'use client';

import { useEffect, useState } from 'react';
import { X, CheckCircle } from 'lucide-react';

interface ToastProps {
  message: string;
  duration?: number;
  onClose?: () => void;
}

export function Toast({ message, duration = 5000, onClose }: ToastProps) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      onClose?.();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-20 right-4 z-50 bg-[#1a1a1a] border border-[#4ecdc4] rounded-lg shadow-2xl p-4 max-w-sm animate-in slide-in-from-right-5">
      <div className="flex items-start gap-3">
        <CheckCircle size={20} className="text-[#4ecdc4] flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="text-sm text-white">{message}</p>
          <p className="text-xs text-white/50 mt-1">Click the verify link in Session Log to check fairness</p>
        </div>
        <button onClick={() => setIsVisible(false)} className="text-white/50 hover:text-white">
          <X size={14} />
        </button>
      </div>
    </div>
  );
}