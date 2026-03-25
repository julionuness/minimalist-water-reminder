import { useEffect, useRef, useState } from "react";
import { WaterTimer } from "./timer";
import { loadSettings, saveSettings, Settings } from "./storage";
import { SettingsPanel } from "../ui/settings";
import { WaterNotification } from "./components/WaterNotification";
import { invoke } from "@tauri-apps/api/core";
import { cn } from "./lib/utils";

const INTERVALS = [10, 20, 30, 45, 60];

// Ring dimensions for compact horizontal layout
const RADIUS = 45;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function formatTime(seconds: number): string {
  const m = Math.floor(Math.abs(seconds) / 60);
  const s = Math.abs(seconds) % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function intervalLabel(min: number): string {
  if (min === 60) return "1h";
  return `${min}m`;
}

export default function App() {
  const [settings, setSettings] = useState<Settings>({
    intervalMinutes: 30,
    soundEnabled: true,
    notificationsEnabled: true,
    autostartEnabled: false,
  });
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [progress, setProgress] = useState(0);

  const timerRef = useRef<WaterTimer>(new WaterTimer());
  const settingsRef = useRef<Settings>(settings);

  useEffect(() => { settingsRef.current = settings; }, [settings]);

  useEffect(() => {
    loadSettings().then((s) => {
      setSettings(s);
      settingsRef.current = s;
      setTimeLeft(s.intervalMinutes * 60);
    });
  }, []);

  useEffect(() => {
    const timer = timerRef.current;
    timer.onTick = (secondsLeft) => {
      setTimeLeft(secondsLeft);
      setProgress(timer.getProgress());
    };
    timer.onComplete = () => {
      // Show main window and notification overlay
      invoke("show_window").catch(console.error);
      setShowNotification(true);
    };
  }, []);

  const handleNotificationOk = () => {
    setShowNotification(false);
    const mins = settingsRef.current.intervalMinutes;
    timerRef.current.start(mins);
    setTimeLeft(mins * 60);
    setProgress(0);
    invoke("hide_window").catch(console.error);
  };

  const handleNotificationDisable = () => {
    setShowNotification(false);
    timerRef.current.stop();
    setIsRunning(false);
    setTimeLeft(settingsRef.current.intervalMinutes * 60);
    setProgress(0);
  };

  const handleStartStop = () => {
    if (isRunning) {
      timerRef.current.stop();
      setIsRunning(false);
      setShowNotification(false);
      setTimeLeft(settings.intervalMinutes * 60);
      setProgress(0);
    } else {
      timerRef.current.start(settings.intervalMinutes);
      setIsRunning(true);
      invoke("hide_window").catch(console.error);
    }
  };

  const handleIntervalSelect = (minutes: number) => {
    if (isRunning) return;
    const next = { ...settings, intervalMinutes: minutes };
    setSettings(next);
    setTimeLeft(minutes * 60);
    setProgress(0);
    saveSettings(next);
  };

  const handleSettingsChange = (updated: Settings) => {
    setSettings(updated);
    settingsRef.current = updated;
    saveSettings(updated);
  };

  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className="relative w-[420px] h-[200px] flex flex-col rounded-[14px] overflow-hidden"
      style={{ background: "#0A0A0C", border: "1px solid rgba(255,255,255,0.07)" }}>

      {/* Notification overlay */}
      {showNotification && (
        <WaterNotification
          soundEnabled={settings.soundEnabled}
          onOk={handleNotificationOk}
          onDisable={handleNotificationDisable}
        />
      )}

      {/* Title bar */}
      <div className="relative flex items-center px-4 pt-3 pb-1 flex-shrink-0">
        {/* Drag region behind everything */}
        <div data-tauri-drag-region className="absolute inset-0" />
        {/* Title */}
        <div data-tauri-drag-region className="flex items-center gap-2 flex-1">
          <img src="/logo.png" alt="logo" className="w-10 h-10 object-contain" draggable={false} />
        </div>
        {/* Buttons — z-10 so they're above the drag region */}
        <div className="relative z-10 flex items-center gap-1">
          <button
            className={cn(
              "w-6 h-6 rounded-md flex items-center justify-center text-zinc-500",
              "hover:text-zinc-300 hover:bg-white/[0.06] transition-colors cursor-pointer border-0 bg-transparent",
              showSettings && "text-zinc-300 bg-white/[0.06]"
            )}
            onClick={() => setShowSettings(v => !v)}
          >
            <svg width="13" height="13" viewBox="0 0 15 15" fill="none">
              <path d="M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M12.15 9.15a1 1 0 0 0 .2 1.1l.04.04a1.21 1.21 0 0 1-1.71 1.71l-.04-.04a1 1 0 0 0-1.1-.2 1 1 0 0 0-.6.91V13a1.21 1.21 0 0 1-2.42 0v-.06a1 1 0 0 0-.66-.91 1 1 0 0 0-1.1.2l-.04.04A1.21 1.21 0 0 1 3 10.56l.04-.04a1 1 0 0 0 .2-1.1 1 1 0 0 0-.91-.6H2a1.21 1.21 0 0 1 0-2.42h.06a1 1 0 0 0 .91-.66 1 1 0 0 0-.2-1.1L2.73 4.6a1.21 1.21 0 0 1 1.71-1.71l.04.04a1 1 0 0 0 1.1.2h.05a1 1 0 0 0 .6-.91V2a1.21 1.21 0 0 1 2.42 0v.06a1 1 0 0 0 .6.91 1 1 0 0 0 1.1-.2l.04-.04a1.21 1.21 0 0 1 1.71 1.71l-.04.04a1 1 0 0 0-.2 1.1v.05a1 1 0 0 0 .91.6H13a1.21 1.21 0 0 1 0 2.42h-.06a1 1 0 0 0-.79.5Z" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
          <button
            className="w-6 h-6 rounded-md flex items-center justify-center text-zinc-500 hover:text-zinc-300 hover:bg-white/[0.06] transition-colors cursor-pointer border-0 bg-transparent"
            onClick={() => invoke("hide_window").catch(console.error)}
          >
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M1 1l8 8M9 1L1 9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      {showSettings ? (
        <SettingsPanel settings={settings} onChange={handleSettingsChange} onBack={() => setShowSettings(false)} />
      ) : (
        <div className="flex flex-1 overflow-hidden px-1 pb-3">
          {/* Left: progress ring */}
          <div className="flex items-center justify-center w-[140px] flex-shrink-0">
            <div className="relative flex items-center justify-center">
              <svg width="108" height="108" viewBox="0 0 108 108"
                style={{ transform: "rotate(-90deg)" }}>
                <circle cx="54" cy="54" r={RADIUS}
                  fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="5" />
                <circle cx="54" cy="54" r={RADIUS}
                  fill="none" stroke="#3B82F6" strokeWidth="5"
                  strokeLinecap="round"
                  strokeDasharray={CIRCUMFERENCE}
                  strokeDashoffset={dashOffset}
                  style={{ transition: "stroke-dashoffset 0.8s ease" }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-[19px] font-bold tracking-[-0.04em] text-zinc-50 leading-none">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-[9px] font-medium text-zinc-500 mt-1 tracking-wide">
                  {isRunning ? "remaining" : "interval"}
                </span>
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="w-px bg-white/[0.06] my-1 flex-shrink-0" />

          {/* Right: chips + button */}
          <div className="flex flex-col flex-1 px-3 gap-2.5 justify-center">
            <div>
              <p className="text-[9px] font-semibold text-zinc-600 uppercase tracking-[0.07em] mb-1.5">every</p>
              <div className="flex flex-wrap gap-1">
                {INTERVALS.map((min) => (
                  <button
                    key={min}
                    disabled={isRunning}
                    onClick={() => handleIntervalSelect(min)}
                    className={cn(
                      "px-2 py-[3px] rounded-full text-[10px] font-semibold",
                      "border transition-all duration-150 cursor-pointer",
                      "disabled:opacity-40 disabled:cursor-not-allowed",
                      settings.intervalMinutes === min
                        ? "bg-zinc-50 border-zinc-50 text-zinc-950"
                        : "bg-white/[0.04] border-white/[0.08] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                    )}
                  >
                    {intervalLabel(min)}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleStartStop}
              className={cn(
                "w-full py-2 rounded-lg text-[12px] font-bold tracking-tight",
                "transition-all duration-150 cursor-pointer border-0",
                isRunning && timeLeft > 0
                  ? "bg-red-500/90 hover:bg-red-500 text-white"
                  : isRunning
                    ? "bg-zinc-700 hover:bg-zinc-600 text-zinc-300"
                    : "bg-zinc-50 hover:bg-white text-zinc-950"
              )}
            >
              {isRunning && timeLeft === 0 ? "Cancel" : isRunning ? "Stop" : "Start"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
