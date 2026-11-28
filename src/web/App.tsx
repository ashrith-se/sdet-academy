import { NavLink, Route, Routes } from 'react-router-dom';
import { SECTIONS, sectionPath } from './sections.js';
import { useApp } from './state.js';
import { Dashboard } from './pages/Dashboard.js';
import { SectionPage } from './pages/SectionPage.js';
import { LessonPage } from './pages/LessonPage.js';
import { MasteryPage } from './pages/MasteryPage.js';
import { SettingsPage } from './pages/SettingsPage.js';
import { InterviewPage } from './pages/InterviewPage.js';
import { MockPage } from './pages/MockPage.js';
import { LibraryPage } from './pages/LibraryPage.js';
import { AchievementsPage } from './pages/AchievementsPage.js';
import { AchievementToast, EngagementChip } from './components/Engagement.js';
import { Empty } from './components/ui.js';

const navCls = ({ isActive }: { isActive: boolean }) =>
  `block rounded-md px-3 py-1.5 text-sm ${
    isActive ? 'bg-(--sidebar-active) text-white font-semibold' : 'text-(--sidebar-fg) hover:bg-(--sidebar-active)/60'
  }`;

export function App() {
  const { theme, toggleTheme, health } = useApp();
  return (
    <div className="flex h-full">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-surface focus:p-2">
        Skip to content
      </a>
      <aside className="w-64 shrink-0 bg-(--sidebar) overflow-y-auto flex flex-col" aria-label="Primary">
        <div className="px-4 py-4">
          <p className="text-white font-bold tracking-tight text-lg">SDET Academy</p>
          <p className="text-xs text-(--sidebar-fg)">Playwright, end to end</p>
        </div>
        <nav aria-label="Sections" className="px-2 pb-4 space-y-0.5 flex-1">
          <NavLink to="/" end className={navCls}>
            Dashboard
          </NavLink>
          {SECTIONS.map((s) => (
            <NavLink key={s.id} to={sectionPath(s.id)} className={navCls}>
              {s.label}
            </NavLink>
          ))}
          <NavLink to="/achievements" className={navCls}>
            Achievements
          </NavLink>
          <NavLink to="/settings" className={navCls}>
            Settings
          </NavLink>
        </nav>
      </aside>
      <div className="flex-1 flex flex-col min-w-0">
        <header className="flex items-center gap-4 px-6 py-2.5 border-b border-line bg-surface">
          <div className="ml-auto flex items-center gap-3">
            <EngagementChip />
            <span
              className="badge bg-accentsoft text-accent"
              title="All data is stored in a local database. No external requests are made."
            >
              Local only - nothing leaves this machine
            </span>
            {health.data && !health.data.executionAvailable && (
              <span className="badge bg-warnsoft text-warn" title={health.data.reason}>
                Execution unavailable
              </span>
            )}
            <button className="btn" onClick={toggleTheme} aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}>
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
          </div>
        </header>
        <main id="main" tabIndex={-1} className="flex-1 overflow-y-auto px-8 py-6">
          <div className="max-w-6xl mx-auto">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/section/:id" element={<SectionPage />} />
              <Route path="/lesson/:id" element={<LessonPage />} />
              <Route path="/mastery" element={<MasteryPage />} />
              <Route path="/interview" element={<InterviewPage />} />
              <Route path="/interview/mock/:id" element={<MockPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/library/:id" element={<LibraryPage />} />
              <Route path="/achievements" element={<AchievementsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Empty title="Page not found" />} />
            </Routes>
          </div>
        </main>
      </div>
      <AchievementToast />
    </div>
  );
}
