import type { Language } from '../../shared/schemas.js';

const NAME: Record<Language, string> = { js: 'JavaScript', ts: 'TypeScript' };

/** Accessible two-tab strip, used inside lessons that offer separate JavaScript and TypeScript exercises. */
export function LanguageTabs({ language, onChange, label = 'Practise in' }: { language: Language; onChange: (l: Language) => void; label?: string }) {
  const tabs: Language[] = ['js', 'ts'];
  function onKey(e: React.KeyboardEvent) {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const next: Language = language === 'js' ? 'ts' : 'js';
    onChange(next);
    document.getElementById(`lang-tab-${next}`)?.focus();
  }
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 border-b border-line mb-4" onKeyDown={onKey}>
      {tabs.map((t) => (
        <button
          key={t}
          id={`lang-tab-${t}`}
          role="tab"
          aria-selected={language === t}
          tabIndex={language === t ? 0 : -1}
          onClick={() => onChange(t)}
          className={`px-5 py-2 text-base font-bold -mb-px border-b-4 ${language === t ? 'border-accent text-accent' : 'border-transparent text-muted hover:text-fg'}`}
        >
          {NAME[t]}
        </button>
      ))}
    </div>
  );
}
