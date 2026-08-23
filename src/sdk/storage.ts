import {
  defaultSettings,
  ensureCurrentMonth,
  type AppSettings,
} from '../earnings/index.ts';
import { parseSettings } from '../settings/parse.ts';

const STORAGE_KEY = 'hamster-salary-counter.settings';

function readLocalFallback(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

function writeLocalFallback(value: string): void {
  try {
    localStorage.setItem(STORAGE_KEY, value);
  } catch {
    /* ignore quota / private mode */
  }
}

async function readStored(): Promise<string | null> {
  try {
    const { Storage } = await import('@apps-in-toss/web-framework');
    const value = await Storage.getItem(STORAGE_KEY);
    if (value != null) return value;
  } catch {
    /* browser / unsupported */
  }
  return readLocalFallback();
}

async function writeStored(value: string): Promise<void> {
  try {
    const { Storage } = await import('@apps-in-toss/web-framework');
    await Storage.setItem(STORAGE_KEY, value);
  } catch {
    /* fall through to local */
  }
  writeLocalFallback(value);
}

export async function loadSettings(now: Date): Promise<AppSettings> {
  const raw = await readStored();
  if (raw == null) return defaultSettings(now);
  try {
    const parsed = parseSettings(JSON.parse(raw) as unknown);
    if (parsed == null) return defaultSettings(now);
    return ensureCurrentMonth(parsed, now);
  } catch {
    return defaultSettings(now);
  }
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await writeStored(JSON.stringify(settings));
}
