import * as Switch from "@radix-ui/react-switch";
import { enable, disable, isEnabled } from "@tauri-apps/plugin-autostart";
import { useEffect } from "react";
import { Settings } from "../src/storage";
import { cn } from "../src/lib/utils";

interface SettingsProps {
  settings: Settings;
  onChange: (updated: Settings) => void;
  onBack: () => void;
}

export function SettingsPanel({ settings, onChange, onBack }: SettingsProps) {
  const update = (key: keyof Settings, value: boolean) => {
    onChange({ ...settings, [key]: value });
  };

  useEffect(() => {
    isEnabled().then((enabled) => {
      if (enabled !== settings.autostartEnabled) {
        onChange({ ...settings, autostartEnabled: enabled });
      }
    }).catch(() => {});
  }, []);

  const handleAutostart = async (v: boolean) => {
    try {
      if (v) await enable();
      else await disable();
      update("autostartEnabled", v);
    } catch (err) {
      console.error("Autostart error:", err);
    }
  };

  return (
    <div className="flex flex-col flex-1 px-4 pb-3 gap-2">
      <button
        onClick={onBack}
        className="flex items-center gap-1.5 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer border-0 bg-transparent w-fit"
      >
        <svg width="13" height="13" viewBox="0 0 15 15" fill="none">
          <path d="M9 3L4 7.5 9 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span className="text-[11px] font-semibold">Settings</span>
      </button>

      <div className="flex gap-3">
        <SettingRow
          label="Sound"
          checked={settings.soundEnabled}
          onCheckedChange={(v) => update("soundEnabled", v)}
        />
        <SettingRow
          label="Notifications"
          checked={settings.notificationsEnabled}
          onCheckedChange={(v) => update("notificationsEnabled", v)}
        />
        <SettingRow
          label="Autostart"
          checked={settings.autostartEnabled}
          onCheckedChange={handleAutostart}
        />
      </div>
    </div>
  );
}

function SettingRow({ label, checked, onCheckedChange }: {
  label: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between px-3 py-2.5 rounded-lg gap-1.5"
      style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>
      <span className="text-[11px] font-medium text-zinc-300">{label}</span>
      <Switch.Root
        checked={checked}
        onCheckedChange={onCheckedChange}
        className={cn(
          "relative w-[34px] h-[20px] rounded-full transition-colors duration-200 cursor-pointer border-0 outline-none",
          checked ? "bg-blue-500" : "bg-zinc-700"
        )}
      >
        <Switch.Thumb
          className="block w-[14px] h-[14px] rounded-full bg-white shadow-sm transition-transform duration-200 will-change-transform translate-x-[3px] data-[state=checked]:translate-x-[17px]"
        />
      </Switch.Root>
    </div>
  );
}
