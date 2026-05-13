'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';
import { useAppStore } from '@/lib/store';

const config = {
  success: { icon: CheckCircle2, bg: 'bg-white', border: 'border-green-200', icon_color: 'text-green-500', text: 'text-gray-800' },
  error:   { icon: XCircle,      bg: 'bg-white', border: 'border-red-200',   icon_color: 'text-red-500',   text: 'text-gray-800' },
  info:    { icon: Info,         bg: 'bg-white', border: 'border-blue-200',  icon_color: 'text-blue-500',  text: 'text-gray-800' },
};

function ToastItem({ id, message, type }: { id: string; message: string; type: 'success' | 'error' | 'info' }) {
  const removeToast = useAppStore((s) => s.removeToast);
  const cfg = config[type];
  const Icon = cfg.icon;

  useEffect(() => {
    const t = setTimeout(() => removeToast(id), 3500);
    return () => clearTimeout(t);
  }, [id, removeToast]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className={`flex items-center gap-3 pl-4 pr-3 py-3 rounded-xl border shadow-lg ${cfg.bg} ${cfg.border} min-w-[280px] max-w-sm`}
    >
      <Icon size={17} className={`shrink-0 ${cfg.icon_color}`} />
      <p className={`text-sm font-medium flex-1 ${cfg.text}`}>{message}</p>
      <button
        onClick={() => removeToast(id)}
        className="p-1 rounded-md hover:bg-gray-100 transition-colors shrink-0"
      >
        <X size={13} className="text-gray-400" />
      </button>
    </motion.div>
  );
}

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem {...t} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
