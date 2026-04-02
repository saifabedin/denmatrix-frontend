import { useState, useEffect, useCallback } from 'react';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import JobsTable from '../components/JobsTable';
import CommandBar from '../components/CommandBar';
import { getStatus } from '../services/api';

export default function Dashboard() {
  const [engineStatuses, setEngineStatuses] = useState({});
  const [cmdResult,      setCmdResult]      = useState(null);
  const [refresh,        setRefresh]        = useState(0);

  // Poll /status every 30s to update engine dots
  const fetchStatus = useCallback(async () => {
    try {
      const res = await getStatus();
      const engines = res?.result?.engines?.engines || [];
      const map = {};
      for (const e of engines) map[e.slug] = e.status;
      setEngineStatuses(map);
    } catch {
      // non-fatal — dots stay gray
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const id = setInterval(fetchStatus, 30000);
    return () => clearInterval(id);
  }, [fetchStatus]);

  function handleCommandResult(data) {
    setCmdResult(data);
    setRefresh(r => r + 1); // trigger JobsTable reload
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <TopBar />

      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar engineStatuses={engineStatuses} />

        {/* Main content */}
        <main style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          padding: 18,
          gap: 14,
          background: 'var(--bg)',
        }}>
          {/* Result banner */}
          {cmdResult && (
            <div className="panel fade-in" style={{
              padding: '14px 18px',
              background: 'var(--accent-dim)',
              border: '1px solid rgba(99,102,241,0.3)',
              flexShrink: 0,
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 700, color: 'var(--accent)' }}>
                  {cmdResult.command} result
                </span>
                <button
                  className="btn btn-ghost"
                  style={{ padding: '2px 8px', fontSize: 11 }}
                  onClick={() => setCmdResult(null)}
                >
                  ✕
                </button>
              </div>
              <pre style={{
                fontSize: 11,
                color: 'var(--text-muted)',
                overflowX: 'auto',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
                maxHeight: 160,
                overflowY: 'auto',
              }}>
                {JSON.stringify(cmdResult.result?.result || cmdResult.result, null, 2)}
              </pre>
            </div>
          )}

          {/* Jobs table fills remaining space */}
          <JobsTable refresh={refresh} />
        </main>
      </div>

      <CommandBar onResult={handleCommandResult} />
    </div>
  );
}
