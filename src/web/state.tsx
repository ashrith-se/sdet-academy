import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Language, LessonMeta } from '../shared/schemas.js';
import { api, ApiError, type Health } from './api.js';
import type { ProgressData } from './progress.js';

export interface Async<T> {
  data: T | null;
  error: ApiError | Error | null;
  loading: boolean;
  reload: () => void;
}

export function useAsync<T>(fn: () => Promise<T>, deps: unknown[]): Async<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const [loading, setLoading] = useState(true);
  const [tick, setTick] = useState(0);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  useEffect(() => {
    let live = true;
    setLoading(true);
    fnRef.current().then(
      (d) => {
        if (!live) return;
        setData(d);
        setError(null);
        setLoading(false);
      },
      (e: unknown) => {
        if (!live) return;
        setError(e instanceof Error ? e : new Error(String(e)));
        setLoading(false);
      },
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, tick]);
  return { data, error, loading, reload: useCallback(() => setTick((t) => t + 1), []) };
}

type Theme = 'light' | 'dark';
const LANG_KEY = 'academy.language';
const THEME_KEY = 'academy.theme';

function readLang(): Language {
  try {
    return localStorage.getItem(LANG_KEY) === 'ts' ? 'ts' : 'js';
  } catch {
    return 'js';
  }
}
function readTheme(): Theme {
  try {
    const t = localStorage.getItem(THEME_KEY);
    if (t === 'light' || t === 'dark') return t;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

interface AppCtx {
  language: Language;
  setLanguage: (l: Language) => void;
  theme: Theme;
  toggleTheme: () => void;
  health: Async<Health>;
  lessons: Async<LessonMeta[]>;
  progress: Async<ProgressData>;
}

const Ctx = createContext<AppCtx | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [language, setLang] = useState<Language>(readLang);
  const [theme, setTheme] = useState<Theme>(readTheme);
  const health = useAsync(api.health, []);
  const curriculum = useAsync(api.curriculum, []);
  const progress = useAsync(api.progress, []);
  const lessons = useMemo<Async<LessonMeta[]>>(
    () => ({ ...curriculum, data: curriculum.data ? curriculum.data.lessons : null }),
    [curriculum],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const value: AppCtx = {
    language,
    setLanguage: (l) => {
      setLang(l);
      try {
        localStorage.setItem(LANG_KEY, l);
      } catch {
        /* ignore */
      }
    },
    theme,
    toggleTheme: () => {
      const n: Theme = theme === 'dark' ? 'light' : 'dark';
      setTheme(n);
      try {
        localStorage.setItem(THEME_KEY, n);
      } catch {
        /* ignore */
      }
    },
    health,
    lessons,
    progress,
  };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('AppProvider missing');
  return c;
}
