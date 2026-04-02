import { useState, useRef } from 'react';
import { sendCommand } from '../services/api';

const COMMANDS = ['/plan', '/deploy', '/test', '/optimize', '/status'];

const HINTS = {
  '/plan':     '/plan <goal>  — e.g. /plan build landing page for Q2',
  '/deploy':   '/deploy <engine_id>  — e.g. /deploy content-generation',
  '/test':     '/test [engine_id]  — e.g. /test brand-knowledge',
  '/optimize': '/optimize  — analyse last 24hr logs and suggest improvements',
  '/status':   '/status  — health check all 15 engines',
};

function parseInput(raw) {
  const trimmed = raw.trim();
  const parts   = trimmed.split(/\s+/);
  const command = parts[0];                // e.g. /plan
  const rest    = parts.slice(1).join(' '); // e.g. build landing page
  return { command, rest };
}

function buildArgs(command, rest) {
  switch (command) {
    case '/plan':     return { goal: rest || 'general plan' };
    case '/deploy':   return { engine_id: rest || '' };
    case '/test':     return rest ? { engine_id: rest } : {};
    case '/optimize': return {};
    case '/status':   return {};
    default:          return {};
  }
}

export default function CommandBar({ onResult }) {
  const [value,   setValue]   = useState('');
  const [running, setRunning] = useState(false);
  const [hint,    setHint]    = useState('');
  const [error,   setError]   = useState('');
  const inputRef = useRef();

  function handleChange(e) {
    const v = e.target.value;
    setValue(v);
    setError('');
    // Show hint for recognised commands
    const cmd = v.trim().split(/\s+/)[0];
    setHint(HINTS[cmd] || (v.startsWith('/') ? `Unknown command "${cmd}"` : ''));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const { command, rest } = parseInput(value);
    if (!COMMANDS.includes(command)) {
      setError(`Unknown command. Valid: ${COMMANDS.join(', ')}`);
      return;
    }
    setRunning(true);
    setError('');
    try {
      const result = await sendCommand(command, buildArgs(command, rest));
      onResult?.({ command, args: buildArgs(command, rest), result });
      setValue('');
      setHint('');
    } catch (err) {
      setError(err.response?.data?.message || err.message);
    } finally {
      setRunning(false);
      inputRef.current?.focus();
    }
  }

  const isValid = COMMANDS.includes(value.trim().split(/\s+/)[0]);

  return (
    <div style={{
      background: 'var(--bg-surface)',
      borderTop: '1px solid var(--border)',
      padding: '10px 18px',
      flexShrink: 0,
    }}>
      {/* Hint / error line */}
      {(hint || error) && (
        <div style={{
          fontSize: 11,
          color: error ? 'var(--red)' : 'var(--text-muted)',
          marginBottom: 6,
          fontFamily: 'monospace',
          paddingLeft: 2,
        }}>
          {error || hint}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
        {/* Prompt prefix */}
        <span style={{
          fontFamily: 'monospace',
          fontSize: 14,
          color: 'var(--accent)',
          fontWeight: 700,
          flexShrink: 0,
          userSelect: 'none',
        }}>
          ›
        </span>

        <input
          ref={inputRef}
          className="input"
          value={value}
          onChange={handleChange}
          placeholder="/plan  /deploy  /test  /optimize  /status"
          disabled={running}
          style={{
            fontFamily: 'monospace',
            fontSize: 13,
            background: 'var(--bg)',
            border: '1px solid var(--border)',
          }}
          autoComplete="off"
          spellCheck={false}
        />

        <button
          type="submit"
          className="btn btn-primary"
          disabled={running || !isValid}
          style={{ flexShrink: 0, minWidth: 68 }}
        >
          {running ? <span className="pulse">···</span> : 'Run'}
        </button>
      </form>
    </div>
  );
}
