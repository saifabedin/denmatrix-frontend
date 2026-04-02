import { useEffect, useState, useCallback } from 'react';
import { getStatus } from '../services/api';

function formatTime(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function StatusBadge({ status }) {
  const cls = {
    queued:  'badge-queued',
    running: 'badge-running',
    done:    'badge-done',
    failed:  'badge-failed',
    pending: 'badge-pending',
  }[status] || 'badge-pending';
  return <span className={`badge ${cls}`}>{status}</span>;
}

export default function JobsTable({ refresh = 0 }) {
  const [jobs, setJobs]       = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  const load = useCallback(async () => {
    try {
      const res = await getStatus();
      const jobSummary = res?.result?.jobs_last_24h || {};
      // Flatten summary into displayable rows
      const rows = Object.entries(jobSummary).map(([status, count]) => ({
        status,
        count,
        engine_slug: 'all',
      }));
      setJobs(rows);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load, refresh]);

  const thStyle = {
    padding: '8px 14px',
    textAlign: 'left',
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: '0.08em',
    textTransform: 'uppercase',
    color: 'var(--text-muted)',
    borderBottom: '1px solid var(--border)',
    whiteSpace: 'nowrap',
  };
  const tdStyle = {
    padding: '10px 14px',
    fontSize: 13,
    borderBottom: '1px solid var(--border-dim)',
    color: 'var(--text)',
  };

  return (
    <div className="panel" style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        padding: '14px 18px',
        borderBottom: '1px solid var(--border)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexShrink: 0,
      }}>
        <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14 }}>
          Engine Jobs — Last 24h
        </span>
        <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: 11 }} onClick={load}>
          ↻ Refresh
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowY: 'auto', flex: 1 }}>
        {loading ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
            <span className="pulse">Loading jobs…</span>
          </div>
        ) : error ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--red)', fontSize: 13 }}>
            {error}
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
            No jobs in the last 24 hours
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Count</th>
                <th style={thStyle}>Scope</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job, i) => (
                <tr key={i} style={{ transition: 'background 0.1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-elevated)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <td style={tdStyle}><StatusBadge status={job.status} /></td>
                  <td style={{ ...tdStyle, fontWeight: 600, color: 'var(--text)' }}>{job.count}</td>
                  <td style={{ ...tdStyle, color: 'var(--text-muted)', fontSize: 12 }}>{job.engine_slug}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
