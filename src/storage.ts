import { appDataDir, join } from "@tauri-apps/api/path";
import {
  readTextFile,
  writeTextFile,
  mkdir,
  exists,
} from "@tauri-apps/plugin-fs";

export interface Settings {
  intervalMinutes: number;
  soundEnabled: boolean;
  notificationsEnabled: boolean;
  autostartEnabled: boolean;
}

const DEFAULT_SETTINGS: Settings = {
  intervalMinutes: 30,
  soundEnabled: true,
  notificationsEnabled: true,
  autostartEnabled: false,
};

async function getConfigPath(): Promise<string> {
  const dataDir = await appDataDir();
  await mkdir(dataDir, { recursive: true });
  return join(dataDir, "config.json");
}

export async function loadSettings(): Promise<Settings> {
  try {
    const configPath = await getConfigPath();
    const fileExists = await exists(configPath);
    if (!fileExists) {
      return { ...DEFAULT_SETTINGS };
    }
    const content = await readTextFile(configPath);
    const parsed = JSON.parse(content) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  try {
    const configPath = await getConfigPath();
    await writeTextFile(configPath, JSON.stringify(settings, null, 2));
  } catch (err) {
    console.error("Failed to save settings:", err);
  }
}
