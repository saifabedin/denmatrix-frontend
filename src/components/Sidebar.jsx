import { useNavigate, useLocation } from 'react-router-dom';

const ENGINES = [
  { slug: 'db-migration',        name: 'DB Auto-Migration',           id: 'DB' },
  { slug: 'brand-knowledge',     name: 'Brand Knowledge',             id: '1'  },
  { slug: 'market-intelligence', name: 'Market Intelligence',         id: '2'  },
  { slug: 'strategy-planning',   name: 'Strategy & Planning',         id: '3'  },
  { slug: 'content-generation',  name: 'Content Generation',          id: '4'  },
  { slug: 'image-generation',    name: 'Image Generation',            id: '5'  },
  { slug: 'video-generation',    name: 'Video Generation',            id: '6'  },
  { slug: 'publishing-spider',   name: 'Publishing Spider',           id: '7'  },
  { slug: 'ads-management',      name: 'Ads Management',              id: '8'  },
  { slug: 'campaign-creator',    name: 'Campaign Creator',            id: '8a' },
  { slug: 'daily-performance',   name: 'Daily Performance',           id: '8b' },
  { slug: 'campaign-activate',   name: 'Campaign Activate',           id: '8c' },
  { slug: 'perf-tracking',       name: 'Perf Tracking Spider',        id: '9'  },
  { slug: 'optimization-spider', name: 'Optimization Spider',         id: '10' },
  { slug: 'orchestrator-brain',  name: 'Orchestrator Brain',          id: '11' },
];

export default function Sidebar({ engineStatuses = {} }) {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <aside style={{
      width: 228,
      flexShrink: 0,
      background: 'var(--bg-surface)',
      borderRight: '1px solid var(--border)',
      display: 'flex',
      flexDirection: 'column',
      overflowY: 'auto',
    }}>
      {/* Section header */}
      <div style={{
        padding: '14px 16px 8px',
        fontSize: 10,
        fontWeight: 700,
        letterSpacing: '0.1em',
        textTransform: 'uppercase',
        color: 'var(--text-muted)',
      }}>
        EC Engines
      </div>

      {/* Engine list */}
      {ENGINES.map(engine => {
        const status  = engineStatuses[engine.slug] || 'unknown';
        const dotClass = status === 'ok' ? 'dot-ok' : status === 'error' ? 'dot-error' : 'dot-unknown';
        const isActive = location.pathname === `/engines/${engine.slug}`;

        return (
          <button
            key={engine.slug}
            onClick={() => navigate(`/engines/${engine.slug}`)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 9,
              padding: '7px 14px',
              background: isActive ? 'var(--accent-dim)' : 'transparent',
              border: 'none',
              borderLeft: isActive ? '2px solid var(--accent)' : '2px solid transparent',
              cursor: 'pointer',
              textAlign: 'left',
              width: '100%',
              transition: 'background 0.12s',
            }}
            onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'var(--bg-elevated)'; }}
            onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
          >
            {/* ID badge */}
            <span style={{
              fontSize: 9,
              fontWeight: 700,
              color: isActive ? 'var(--accent)' : 'var(--text-dim)',
              width: 20,
              flexShrink: 0,
              letterSpacing: '0.02em',
            }}>
              {engine.id}
            </span>

            {/* Name */}
            <span className="truncate" style={{
              flex: 1,
              fontSize: 12,
              color: isActive ? 'var(--text)' : 'var(--text-muted)',
              fontWeight: isActive ? 600 : 400,
            }}>
              {engine.name}
            </span>

            {/* Status dot */}
            <span className={`dot ${dotClass}`} />
          </button>
        );
      })}

      <div style={{ flex: 1 }} />

      {/* Footer stats */}
      <div style={{
        padding: '12px 16px',
        borderTop: '1px solid var(--border)',
        fontSize: 11,
        color: 'var(--text-muted)',
        display: 'flex',
        gap: 12,
      }}>
        <span style={{ color: 'var(--green)', fontWeight: 600 }}>
          ● {Object.values(engineStatuses).filter(s => s === 'ok').length} up
        </span>
        <span style={{ color: 'var(--red)', fontWeight: 600 }}>
          ● {Object.values(engineStatuses).filter(s => s === 'error').length} down
        </span>
      </div>
    </aside>
  );
}

export { ENGINES };
