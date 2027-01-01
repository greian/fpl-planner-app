import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createApi, type Api } from './api';
import type { ChipName, ChipSetting, Plan, Position } from './types';

/** A player the user picked, kept with its name so lists render without a lookup. */
export interface PickedPlayer { id: number; name: string; team: string; position: Position }

/** A transfer made in the FPL app since the last deadline, which FPL does not publish until it passes. */
export interface MadeTransfer { event: number; out: PickedPlayer; in: PickedPlayer }

export interface Preferences {
  freeTransfers: number;
  horizon: number;
  decay: number;
  /** undefined = no limit */
  maxHits?: number;
  locked: PickedPlayer[];
  banned: PickedPlayer[];
  /** Max players per team, by team id. */
  teamMax: Record<string, number>;
  rollGws: number[];
  /** Your own belief per player id: factor 1.2 = 20 % more expected points than the model. */
  beliefs: Record<string, { player: PickedPlayer; factor: number }>;
  /** Unset chips use the server default: auto if the chip expires within the plan. */
  chips: Partial<Record<ChipName, ChipSetting>>;
  /** Transfers already made for the next deadline. */
  made: MadeTransfer[];
}

export interface Settings { apiUrl: string; entryId: number | null; prefs: Preferences }

const DEFAULT_API = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';
export const defaultPrefs: Preferences = {
  freeTransfers: 1, horizon: 6, decay: 0.9, locked: [], banned: [], teamMax: {}, rollGws: [], beliefs: {}, chips: {}, made: [],
};

/** The made transfers that count: those for the coming deadline. */
export const madeFor = (prefs: Preferences, nextEvent: number | undefined) =>
  nextEvent ? prefs.made.filter((t) => t.event === nextEvent) : [];
const KEY = 'fpl-planner/settings/v2';

interface Ctx {
  ready: boolean;
  settings: Settings;
  api: Api;
  update: (patch: Partial<Settings>) => void;
  updatePrefs: (patch: Partial<Preferences>) => void;
  /** The last plan made, for the result screen. */
  plan: Plan | null;
  setPlan: (p: Plan | null) => void;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>({ apiUrl: DEFAULT_API, entryId: null, prefs: defaultPrefs });
  const [ready, setReady] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => {
        if (!raw) return;
        const saved = JSON.parse(raw) as Partial<Settings>;
        setSettings((s) => ({ ...s, ...saved, prefs: { ...defaultPrefs, ...saved.prefs } }));
      })
      .catch(() => {}) // storage missing or corrupt: start from defaults
      .finally(() => setReady(true));
  }, []);

  const persist = useCallback((next: Settings) => {
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
    return next;
  }, []);
  const update = useCallback((patch: Partial<Settings>) => setSettings((s) => persist({ ...s, ...patch })), [persist]);
  const updatePrefs = useCallback(
    (patch: Partial<Preferences>) => setSettings((s) => persist({ ...s, prefs: { ...s.prefs, ...patch } })),
    [persist],
  );
  const api = useMemo(() => createApi(settings.apiUrl), [settings.apiUrl]);

  return (
    <SettingsContext.Provider value={{ ready, settings, api, update, updatePrefs, plan, setPlan }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings(): Ctx {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings outside SettingsProvider');
  return ctx;
}
