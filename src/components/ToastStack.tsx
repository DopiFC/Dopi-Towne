import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, Bell, Check, X } from 'lucide-react';
import type { ToastMessage } from '../game/types';

const AUTO_CLOSE_MS = 3500;
const EXIT_ANIMATION_MS = 220;
const MAX_VISIBLE_TOASTS = 4;

interface BadgeConfig {
  badgeGradient: string;
  badgeBorder: string;
  progressBar: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}

const TOAST_BADGE_CONFIG: Record<ToastMessage['type'], BadgeConfig> = {
  success: {
    badgeGradient: 'bg-gradient-to-b from-[#4ade80] to-[#16a34a]',
    badgeBorder: 'border-[#14532d]',
    progressBar: 'bg-gradient-to-r from-[#4ade80] to-[#16a34a]',
    Icon: Check,
  },
  warning: {
    badgeGradient: 'bg-gradient-to-b from-[#fbbf24] to-[#d97706]',
    badgeBorder: 'border-[#78350f]',
    progressBar: 'bg-gradient-to-r from-[#fbbf24] to-[#d97706]',
    Icon: AlertTriangle,
  },
  error: {
    badgeGradient: 'bg-gradient-to-b from-[#f87171] to-[#dc2626]',
    badgeBorder: 'border-[#7f1d1d]',
    progressBar: 'bg-gradient-to-r from-[#f87171] to-[#dc2626]',
    Icon: X,
  },
  info: {
    badgeGradient: 'bg-gradient-to-b from-[#60a5fa] to-[#2563eb]',
    badgeBorder: 'border-[#1e3a8a]',
    progressBar: 'bg-gradient-to-r from-[#60a5fa] to-[#2563eb]',
    Icon: Bell,
  },
};

const WoodToastItem: React.FC<{
  toast: ToastMessage;
  onDismiss: (id: string) => void;
}> = ({ toast, onDismiss }) => {
  const [isPaused, setIsPaused] = useState(false);
  const [isExiting, setIsExiting] = useState(false);

  const remainingMsRef = useRef<number>(AUTO_CLOSE_MS);
  const startedAtRef = useRef<number>(Date.now());
  const closeTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const isExitingRef = useRef<boolean>(false);

  const clearTimers = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  const triggerExit = useCallback(() => {
    if (isExitingRef.current) return;
    isExitingRef.current = true;
    setIsExiting(true);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    exitTimerRef.current = window.setTimeout(() => {
      onDismiss(toast.id);
    }, EXIT_ANIMATION_MS);
  }, [onDismiss, toast.id]);

  const startCountdown = useCallback(
    (durationMs: number) => {
      if (isExitingRef.current) return;
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      startedAtRef.current = Date.now();
      closeTimerRef.current = window.setTimeout(() => {
        triggerExit();
      }, Math.max(80, durationMs));
    },
    [triggerExit]
  );

  useEffect(() => {
    startCountdown(remainingMsRef.current);
    return () => {
      clearTimers();
    };
  }, [startCountdown, clearTimers]);

  const handleMouseEnter = () => {
    if (isExitingRef.current) return;
    setIsPaused(true);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    const elapsed = Date.now() - startedAtRef.current;
    remainingMsRef.current = Math.max(120, remainingMsRef.current - elapsed);
  };

  const handleMouseLeave = () => {
    if (isExitingRef.current) return;
    setIsPaused(false);
    startCountdown(remainingMsRef.current);
  };

  const { badgeGradient, badgeBorder, progressBar, Icon } =
    TOAST_BADGE_CONFIG[toast.type] ?? TOAST_BADGE_CONFIG.info;

  return (
    <div
      role="status"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`pointer-events-auto relative w-auto min-w-[270px] max-w-[min(360px,calc(100vw-2rem))] border-[3px] border-[#593211] rounded-2xl p-2.5 dopi-wood-toast select-none ${
        isExiting ? 'animate-dopi-toast-exit' : 'animate-dopi-toast-enter'
      }`}
    >
      {/* 4 chiếc đinh tán gỗ/đồng nhỏ ở 4 góc bảng */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 left-1.5 w-2 h-2 rounded-full bg-[#4a280b] border border-[#e5b582]/75 shadow-[inset_0_1px_0_rgba(255,240,214,0.45)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#4a280b] border border-[#e5b582]/75 shadow-[inset_0_1px_0_rgba(255,240,214,0.45)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1.5 w-2 h-2 rounded-full bg-[#4a280b] border border-[#e5b582]/75 shadow-[inset_0_1px_0_rgba(255,240,214,0.45)]"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 right-1.5 w-2 h-2 rounded-full bg-[#4a280b] border border-[#e5b582]/75 shadow-[inset_0_1px_0_rgba(255,240,214,0.45)]"
      />

      {/* Lòng nội dung giấy da ấm lồng trong khung gỗ */}
      <div className="bg-[#fff7e6] border-2 border-[#c98f50] rounded-xl px-3 py-2.5 shadow-[inset_0_2px_4px_rgba(125,71,26,0.15)] flex items-center gap-2.5">
        {/* Huy hiệu icon 3D bên trái */}
        <div
          aria-hidden="true"
          className={`w-8 h-8 rounded-full ${badgeGradient} border-2 ${badgeBorder} shadow-[0_2px_0_rgba(45,22,5,0.28),inset_0_1.5px_0_rgba(255,255,255,0.55)] flex items-center justify-center shrink-0 text-white`}
        >
          <Icon className="w-4 h-4 drop-shadow-[0_1px_1px_rgba(0,0,0,0.35)]" strokeWidth={2.75} />
        </div>

        {/* Nội dung chữ nâu gỗ đậm sắc nét */}
        <span className="flex-1 min-w-0 text-[#4a280b] font-bold text-sm leading-snug break-words">
          {toast.message}
        </span>

        {/* Nút đóng × dạng nút tròn gỗ nổi nhỏ góc trên phải */}
        <button
          type="button"
          onClick={triggerExit}
          aria-label="Đóng thông báo"
          className="self-start -mt-0.5 -mr-1 w-6 h-6 rounded-full bg-gradient-to-b from-[#c7864b] to-[#844d1e] border-[1.5px] border-[#4a280b] text-[#fff7e6] font-extrabold text-sm leading-none shadow-[0_2px_0_#45250a,inset_0_1px_0_rgba(255,230,190,0.55)] hover:brightness-110 active:translate-y-[1px] active:shadow-[0_1px_0_#45250a] flex items-center justify-center shrink-0 cursor-pointer transition-all"
        >
          ×
        </button>
      </div>

      {/* Thanh tiến trình đếm ngược mỏng ở cạnh dưới bên trong bảng */}
      <div
        aria-hidden="true"
        className="mt-1.5 mx-2 h-1 rounded-full bg-[#45250a]/55 overflow-hidden shadow-[inset_0_1px_1px_rgba(0,0,0,0.4)]"
      >
        <div
          className={`h-full w-full rounded-full ${progressBar} animate-dopi-toast-progress`}
          style={{ animationPlayState: isPaused ? 'paused' : 'running' }}
        />
      </div>
    </div>
  );
};

export const ToastStack: React.FC<{
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}> = ({ toasts, onDismiss }) => {
  if (toasts.length === 0) return null;

  const visibleToasts = toasts.slice(-MAX_VISIBLE_TOASTS);

  return (
    <div
      className="fixed top-4 right-4 z-[9999] flex flex-col items-end gap-3 pointer-events-none"
      aria-live="polite"
    >
      {visibleToasts.map((toast) => (
        <WoodToastItem key={toast.id} toast={toast} onDismiss={onDismiss} />
      ))}
    </div>
  );
};
