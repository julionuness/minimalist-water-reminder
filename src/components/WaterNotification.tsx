import { useEffect, useRef, useState } from "react";
import { cn } from "../lib/utils";

interface Props {
  soundEnabled: boolean;
  onOk: () => void;
  onDisable: () => void;
}

const AUTO_DISMISS = 12;

export function WaterNotification({ soundEnabled, onOk, onDisable }: Props) {
  const [countdown, setCountdown] = useState(AUTO_DISMISS);
  const [visible, setVisible] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    setTimeout(() => setVisible(true), 20);

    if (soundEnabled) {
      const a = new Audio("/sound.mp3");
      a.loop = true;
      a.play().catch(() => {});
      audioRef.current = a;
    }

    return () => stopSound();
  }, [soundEnabled]);

  const stopSound = () => {
    audioRef.current?.pause();
    audioRef.current = null;
  };

  useEffect(() => {
    if (countdown <= 0) { stopSound(); onOk(); return; }
    const t = setTimeout(() => setCountdown(c => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleOk = () => { stopSound(); onOk(); };
  const handleDisable = () => { stopSound(); onDisable(); };

  const R = 10, C = 2 * Math.PI * R;

  return (
    <div
      className={cn(
        "absolute inset-0 z-50 flex items-center justify-center rounded-[14px]",
        "transition-opacity duration-200",
        visible ? "opacity-100" : "opacity-0"
      )}
      style={{ background: "rgba(9,9,11,0.88)", backdropFilter: "blur(8px)" }}
    >
      <div className="flex items-center gap-4 px-5 w-full">
        {/* Icon */}
        <div
          className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
          style={{ background: "rgba(59,130,246,0.15)", border: "1.5px solid rgba(59,130,246,0.3)" }}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L6 10c0 3.31 2.69 6 6 6s6-2.69 6-6L12 2z" fill="#3B82F6" opacity="0.9" />
            <circle cx="12" cy="10" r="2.5" fill="white" opacity="0.85" />
          </svg>
        </div>

        {/* Text */}
        <div className="flex flex-col gap-0.5 flex-1 min-w-0">
          <span className="text-[13px] font-bold tracking-tight text-zinc-50 leading-none">
            Time to drink water!
          </span>
          <span className="text-[11px] text-zinc-500">Stay hydrated.</span>
        </div>

        {/* Countdown ring */}
        <div className="relative flex items-center justify-center w-6 h-6 flex-shrink-0">
          <svg width="24" height="24" viewBox="0 0 24 24" style={{ transform: "rotate(-90deg)" }}>
            <circle cx="12" cy="12" r={R} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="2.5" />
            <circle cx="12" cy="12" r={R} fill="none" stroke="rgba(113,113,122,0.5)"
              strokeWidth="2.5" strokeLinecap="round"
              strokeDasharray={C} strokeDashoffset={C * (1 - countdown / AUTO_DISMISS)}
              style={{ transition: "stroke-dashoffset 0.9s linear" }}
            />
          </svg>
          <span className="absolute text-[8px] font-bold text-zinc-500">{countdown}</span>
        </div>

        {/* Buttons */}
        <div className="flex gap-2 flex-shrink-0">
          <button
            onClick={handleDisable}
            className="px-4 py-2 rounded-lg text-[12px] font-semibold border border-white/[0.08] bg-white/[0.04] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.08] transition-all cursor-pointer"
          >
            Disable
          </button>
          <button
            onClick={handleOk}
            className="px-4 py-2 rounded-lg text-[12px] font-semibold bg-blue-500 hover:bg-blue-400 text-white border-0 transition-all cursor-pointer"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  );
}
