import { useRef, useState } from 'react';
import { api } from '../api.js';
import { useApp } from '../state.js';
import { PageHeader } from '../components/ui.js';

export function SettingsPage() {
  const { progress, health } = useApp();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pendingImport, setPendingImport] = useState<{ name: string; data: unknown } | null>(null);
  const [resetText, setResetText] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const fail = (e: unknown) => setMsg({ ok: false, text: e instanceof Error ? e.message : 'Failed' });

  async function exportBackup() {
    try {
      const data = await api.backup();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sdet-academy-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMsg({ ok: true, text: 'Backup downloaded.' });
    } catch (e) {
      fail(e);
    }
  }

  async function pickFile(f: File | undefined) {
    if (!f) return;
    try {
      setPendingImport({ name: f.name, data: JSON.parse(await f.text()) });
      setMsg(null);
    } catch {
      setPendingImport(null);
      setMsg({ ok: false, text: 'That file is not valid JSON.' });
    }
  }

  async function doImport() {
    if (!pendingImport) return;
    try {
      await api.importBackup(pendingImport.data, true);
      setPendingImport(null);
      if (fileRef.current) fileRef.current.value = '';
      progress.reload();
      setMsg({ ok: true, text: 'Backup imported.' });
    } catch (e) {
      fail(e);
    }
  }

  async function doReset() {
    try {
      await api.reset();
      setResetText('');
      progress.reload();
      setMsg({ ok: true, text: 'Progress reset.' });
    } catch (e) {
      fail(e);
    }
  }

  return (
    <>
      <PageHeader title="Settings" subtitle="Everything is stored locally on this machine." />
      {msg && (
        <p role={msg.ok ? 'status' : 'alert'} className={`card mb-4 text-sm ${msg.ok ? 'text-good' : 'text-bad'}`}>{msg.text}</p>
      )}
      <div className="space-y-5">
        <section className="card" aria-labelledby="exec-h">
          <h2 id="exec-h" className="font-bold mb-1">Code execution</h2>
          {health.data ? (
            <p className="text-sm">
              {health.data.executionAvailable ? 'Available.' : `Unavailable${health.data.reason ? `: ${health.data.reason}` : '.'}`}
            </p>
          ) : (
            <p className="text-sm text-muted">{health.error ? health.error.message : 'Checking...'}</p>
          )}
        </section>

        <section className="card" aria-labelledby="exp-h">
          <h2 id="exp-h" className="font-bold mb-1">Export backup</h2>
          <p className="text-sm text-muted mb-3">Download all your progress as a JSON file.</p>
          <button className="btn btn-primary" onClick={exportBackup}>Export backup</button>
        </section>

        <section className="card" aria-labelledby="imp-h">
          <h2 id="imp-h" className="font-bold mb-1">Import backup</h2>
          <p className="text-sm text-muted mb-3">Importing replaces your current progress. Export first if unsure.</p>
          <input ref={fileRef} type="file" accept="application/json,.json" aria-label="Backup file" onChange={(e) => pickFile(e.target.files?.[0])} />
          {pendingImport && (
            <div role="alertdialog" aria-label="Confirm import" className="mt-3 p-3 rounded-md bg-warnsoft text-warn">
              <p className="text-sm mb-2">Replace current progress with <b>{pendingImport.name}</b>?</p>
              <div className="flex gap-2">
                <button className="btn btn-danger" onClick={doImport}>Yes, import</button>
                <button className="btn" onClick={() => setPendingImport(null)}>Cancel</button>
              </div>
            </div>
          )}
        </section>

        <section className="card border-bad!" aria-labelledby="rst-h">
          <h2 id="rst-h" className="font-bold mb-1 text-bad">Reset progress</h2>
          <p className="text-sm text-muted mb-3">Permanently deletes attempts, completions and mastery evidence. Type <b>RESET</b> to enable the button.</p>
          <div className="flex gap-2 items-center">
            <input className="input" aria-label="Type RESET to confirm" value={resetText} onChange={(e) => setResetText(e.target.value)} placeholder="RESET" />
            <button className="btn btn-danger" disabled={resetText !== 'RESET'} onClick={doReset}>Reset progress</button>
          </div>
        </section>
      </div>
    </>
  );
}
