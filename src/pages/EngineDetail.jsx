import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import { runEngine, getJobStatus } from '../services/api';
import { getBrandId } from '../store/auth';

const ENGINE_META = {
  'db-migration':        { name: 'EC Engine DB: Database Auto-Migration',          id: 'DB',  description: 'Automated database schema migration and versioning.' },
  'brand-knowledge':     { name: 'EC Engine 1: Brand Knowledge',                   id: '1',   description: 'Brand knowledge base management and contextual retrieval.' },
  'market-intelligence': { name: 'EC Engine 2: Market Intelligence',               id: '2',   description: 'Competitor analysis, trend detection, and market signals.' },
  'strategy-planning':   { name: 'EC Engine 3: Strategy & Content Planning',       id: '3',   description: 'AI-driven campaign strategy and content calendar planning.' },
  'content-generation':  { name: 'EC Engine 4: Content Generation',                id: '4',   description: 'Long-form, social, and email content generation.' },
  'image-generation':    { name: 'EC Engine 5: Image Generation',                  id: '5',   description: 'AI image generation for campaigns and creatives.' },
  'video-generation':    { name: 'EC Engine 6: Video Generation Professional',     id: '6',   description: 'Two-stage professional video generation pipeline.' },
  'publishing-spider':   { name: 'EC Engine 7: Publishing Spider Web',             id: '7',   description: 'Multi-channel content distribution and publishing.' },
  'ads-management':      { name: 'EC Engine 8: Ads Management',                    id: '8',   description: 'Parent orchestrator for all paid advertising operations.' },
  'campaign-creator':    { name: 'EC Engine 8a: Ads Campaign Creator',             id: '8a',  description: 'Create new Google/Meta ad campaigns.' },
  'daily-performance':   { name: 'EC Engine 8b: Ads Daily Performance',            id: '8b',  description: 'Daily ad performance reporting and insights.' },
  'campaign-activate':   { name: 'EC Engine 8c: Ads Campaign Activate',            id: '8c',  description: 'Activate, pause, or adjust campaign budgets.' },
  'perf-tracking':       { name: 'EC Engine 9: Performance Tracking Spider',       id: '9',   description: 'Cross-channel performance tracking and attribution.' },
  'optimization-spider': { name: 'EC Engine 10: Optimization Spider',              id: '10',  description: 'A/B testing, iteration, and automated optimization.' },
  'orchestrator-brain':  { name: 'EC Engine 11: Orchestrator Brain',               id: '11',  description: 'Master workflow coordinator across all engines.' },
};

function StatusBadge({ status }) {
  const map = {
    queued:  ['badge-queued',  'Queued'],
    running: ['badge-running', 'Running'],
    done:    ['badge-done',    'Done'],
    failed:  ['badge-failed',  'Failed'],
  };
  const [cls, label] = map[status] || ['badge-pending', status || '—'];
  return <span className={`badge ${cls}`}>{label}</span>;
}

export default function EngineDetail() {
  const { slug }    = useParams();
  const navigate    = useNavigate();
  const brand_id    = getBrandId();
  const meta        = ENGINE_META[slug] || { name: slug, id: '?', description: '' };

  const [input,     setInput]     = useState('{}');
  const [inputErr,  setInputErr]  = useState('');
  const [running,   setRunning]   = useState(false);
  const [job,       setJob]       = useState(null);
  const [polling,   setPolling]   = useState(false);
  const [error,     setError]     = useState('');

  // Poll job status until done/failed
  useEffect(() => {
    if (!job?.job_id || ['done', 'failed'].includes(job.status)) return;
    setPolling(true);
    const id = setInterval(async () => {
      try {
        const res = await getJobStatus(slug, job.job_id, brand_id);
        setJob(res.result || res);
        if (['done', 'failed'].includes(res?.result?.status || res?.status)) {
          clearInterval(id);
          setPolling(false);
        }
      } catch { clearInterval(id); setPolling(false); }
    }, 3000);
    return () => { clearInterval(id); setPolling(false); };
  }, [job?.job_id, job?.status, slug, brand_id]);

  async function handleRun() {
    let parsed;
    try { parsed = JSON.parse(input); }
    catch { setInputErr('Input must be valid JSON'); return; }

    setInputErr('');
    setRunning(true);
    setJob(null);
    setError('');
    try {
      const res = await runEngine(slug, brand_id, parsed);
      setJob(res);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden' }}>
      <TopBar />
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>
        <Sidebar />

        <main style={{ flex: 1, overflowY: 'auto', padding: 24, background: 'var(--bg)' }}>
          {/* Breadcrumb */}
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 18 }}>
            <span style={{ cursor: 'pointer' }} onClick={() => navigate('/dashboard')}>Dashboard</span>
            {' / '}
            <span style={{ color: 'var(--text)' }}>{meta.name}</span>
          </div>

          {/* Engine header */}
          <div className="panel fade-in" style={{ padding: '22px 24px', marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10,
                background: 'var(--accent-dim)',
                border: '1px solid rgba(99,102,241,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontFamily: 'var(--font-heading)', fontSize: 13, fontWeight: 800,
                color: 'var(--accent)', flexShrink: 0,
              }}>
                {meta.id}
              </div>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: 18, letterSpacing: '-0.01em', marginBottom: 4 }}>{meta.name}</h2>
                <p style={{ color: 'var(--text-muted)', fontSize: 13 }}>{meta.description}</p>
                <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-dim)', fontFamily: 'monospace' }}>
                  POST /api/engines/{slug}/run
                </div>
              </div>
            </div>
          </div>

          {/* Input */}
          <div className="panel" style={{ padding: '18px 20px', marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Input Payload (JSON)
            </label>
            <textarea
              className="input"
              value={input}
              onChange={e => { setInput(e.target.value); setInputErr(''); }}
              rows={5}
              style={{
                fontFamily: 'monospace',
                fontSize: 12,
                resize: 'vertical',
                lineHeight: 1.7,
              }}
            />
            {inputErr && (
              <div style={{ marginTop: 6, fontSize: 12, color: 'var(--red)' }}>{inputErr}</div>
            )}
            <div style={{ marginTop: 12, display: 'flex', gap: 10 }}>
              <button
                className="btn btn-primary"
                onClick={handleRun}
                disabled={running || !brand_id}
                style={{ minWidth: 120 }}
              >
                {running ? <span className="pulse">Triggering…</span> : '▶  Run Engine'}
              </button>
              {!brand_id && (
                <span style={{ fontSize: 12, color: 'var(--red)', alignSelf: 'center' }}>
                  No brand_id in session — log in again
                </span>
              )}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="panel" style={{
              padding: '14px 18px', marginBottom: 14,
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.2)',
              color: 'var(--red)', fontSize: 13,
            }}>
              {error}
            </div>
          )}

          {/* Job result */}
          {job && (
            <div className="panel fade-in" style={{ padding: '18px 20px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 14 }}>
                  Job Result
                </span>
                <StatusBadge status={job.status} />
                {polling && (
                  <span style={{ fontSize: 11, color: 'var(--text-muted)' }} className="pulse">
                    polling…
                  </span>
                )}
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
                {[
                  ['Job ID',    job.job_id],
                  ['Engine',    job.engine_id || slug],
                  ['Brand',     job.brand_id],
                  ['Est. time', job.estimated_seconds ? `~${job.estimated_seconds}s` : '—'],
                ].map(([label, val]) => (
                  <div key={label} style={{ padding: '10px 14px', background: 'var(--bg)', borderRadius: 7, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 3 }}>{label}</div>
                    <div style={{ fontSize: 12, fontFamily: 'monospace', color: 'var(--text)' }} className="truncate">{val || '—'}</div>
                  </div>
                ))}
              </div>

              {job.result && (
                <>
                  <div style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)', marginBottom: 6 }}>
                    Output
                  </div>
                  <pre style={{
                    background: 'var(--bg)',
                    border: '1px solid var(--border)',
                    borderRadius: 6,
                    padding: '12px 14px',
                    fontSize: 11,
                    color: 'var(--text-muted)',
                    overflowX: 'auto',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    maxHeight: 280,
                    overflowY: 'auto',
                  }}>
                    {JSON.stringify(job.result, null, 2)}
                  </pre>
                </>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
