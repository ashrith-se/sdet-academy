import type { ReactNode } from 'react';
import type { MasteryState } from '../../shared/schemas.js';
import { ApiError } from '../api.js';
import type { LessonStatus, Outcome } from '../progress.js';

export function ErrorBox({ error, onRetry }: { error: Error; onRetry?: () => void }) {
  const down = error instanceof ApiError && error.kind === 'network';
  return (
    <div role="alert" className="card border-bad! bg-badsoft!">
      <p className="font-semibold text-bad">{down ? 'API not running - start with npm run dev' : 'Something went wrong'}</p>
      {!down && <p className="text-sm mt-1">{error.message}</p>}
      {down && <p className="text-sm mt-1 text-muted">The UI talks only to the local API on 127.0.0.1:4310.</p>}
      {onRetry && (
        <button className="btn mt-3" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}

export function Loading({ label = 'Loading' }: { label?: string }) {
  return (
    <p role="status" className="text-muted py-6">
      {label}...
    </p>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="card text-center py-10">
      <p className="font-semibold">{title}</p>
      {children && <div className="text-muted text-sm mt-1">{children}</div>}
    </div>
  );
}

export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between gap-4 mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
        {subtitle && <p className="text-muted mt-0.5">{subtitle}</p>}
      </div>
      {right}
    </div>
  );
}

const TONE: Record<string, string> = {
  good: 'bg-goodsoft text-good',
  warn: 'bg-warnsoft text-warn',
  bad: 'bg-badsoft text-bad',
  info: 'bg-infosoft text-info',
  neutral: 'bg-surface2 text-muted border-line!',
  accent: 'bg-accentsoft text-accent',
};

export function Badge({ tone = 'neutral', children }: { tone?: keyof typeof TONE; children: ReactNode }) {
  return <span className={`badge ${TONE[tone]}`}>{children}</span>;
}

export function DepthBadge({ depth }: { depth: 'hands-on' | 'content' | 'outline' }) {
  const tone = depth === 'hands-on' ? 'accent' : depth === 'content' ? 'info' : 'neutral';
  return <Badge tone={tone}>{depth}</Badge>;
}

export function StatusBadge({ status }: { status: LessonStatus }) {
  if (status === 'complete') return <Badge tone="good">complete</Badge>;
  if (status === 'in-progress') return <Badge tone="warn">in progress</Badge>;
  return <Badge>not started</Badge>;
}

export function MasteryBadge({ state }: { state: MasteryState }) {
  const tone: Record<MasteryState, string> = {
    'not-started': 'neutral',
    learning: 'info',
    practising: 'warn',
    competent: 'accent',
    advanced: 'good',
    mastered: 'good',
  };
  return <Badge tone={tone[state]}>{state}</Badge>;
}

export function OutcomeBadge({ outcome }: { outcome: Outcome }) {
  const m: Record<Outcome, [string, string]> = {
    validated: ['good', 'validated'],
    passed: ['warn', 'passed, not validated'],
    failed: ['bad', 'failed'],
    error: ['bad', 'error'],
    timeout: ['bad', 'timed out'],
  };
  return <Badge tone={m[outcome][0]}>{m[outcome][1]}</Badge>;
}

export function ProgressBar({ pct, label }: { pct: number; label: string }) {
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-2 rounded-full bg-surface2 overflow-hidden"
    >
      <div className="h-full bg-accent" style={{ width: `${pct}%` }} />
    </div>
  );
}
