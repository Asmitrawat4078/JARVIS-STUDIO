import React from 'react';
import { X, CheckCircle2, AlertTriangle, Info, ShieldAlert, Zap, Terminal } from 'lucide-react';

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  type: 'INFO' | 'SUCCESS' | 'WARN' | 'ERROR' | 'HARDWARE';
  timestamp: string;
}

interface NotificationToastCenterProps {
  notifications: ToastNotification[];
  onDismiss: (id: string) => void;
  playTone: (freq?: number, type?: OscillatorType) => void;
}

export const NotificationToastCenter: React.FC<NotificationToastCenterProps> = ({
  notifications,
  onDismiss,
  playTone,
}) => {
  if (notifications.length === 0) return null;

  return (
    <div className="fixed top-16 right-5 z-[100] flex flex-col space-y-3 max-w-sm w-full pointer-events-none font-mono">
      {notifications.map((n) => {
        let borderStyle = 'border-[#00BFFF]/50 bg-[#080808]/90 text-[#E0F7FA] shadow-[0_0_20px_rgba(0,191,255,0.2)]';
        let Icon = Info;
        let iconColor = 'text-[#00BFFF]';

        if (n.type === 'SUCCESS') {
          borderStyle = 'border-emerald-500/50 bg-[#080808]/90 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.25)]';
          Icon = CheckCircle2;
          iconColor = 'text-emerald-400';
        } else if (n.type === 'WARN') {
          borderStyle = 'border-amber-500/50 bg-[#080808]/90 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.25)]';
          Icon = AlertTriangle;
          iconColor = 'text-amber-400';
        } else if (n.type === 'ERROR') {
          borderStyle = 'border-rose-500/50 bg-[#080808]/90 text-rose-200 shadow-[0_0_20px_rgba(244,63,94,0.25)]';
          Icon = ShieldAlert;
          iconColor = 'text-rose-400';
        } else if (n.type === 'HARDWARE') {
          borderStyle = 'border-teal-400/60 bg-[#050608]/95 text-teal-200 shadow-[0_0_25px_rgba(45,212,191,0.3)]';
          Icon = Zap;
          iconColor = 'text-teal-300 animate-pulse';
        }

        return (
          <div
            key={n.id}
            className={`pointer-events-auto p-3.5 rounded-2xl border backdrop-blur-xl transition-all duration-300 animate-slideInRight flex items-start space-x-3 ${borderStyle}`}
          >
            <Icon className={`w-5 h-5 flex-shrink-0 mt-0.5 ${iconColor}`} />
            <div className="flex-1 space-y-0.5 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider">{n.title}</span>
                <span className="text-[10px] text-[#94a3b8]">{n.timestamp}</span>
              </div>
              <p className="text-xs font-sans text-slate-300 leading-snug break-words">{n.message}</p>
            </div>
            <button
              onClick={() => {
                playTone(400, 'sine');
                onDismiss(n.id);
              }}
              className="text-slate-400 hover:text-white p-1 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
