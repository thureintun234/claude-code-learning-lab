import { useEffect, useState } from 'react';

/** Reads a token's resolved value from :root so docs never drift from styles/tokens.css. */
function useTokenValue(name: string) {
  const [value, setValue] = useState('');
  useEffect(() => {
    setValue(getComputedStyle(document.documentElement).getPropertyValue(name).trim());
  }, [name]);
  return value;
}

const code: React.CSSProperties = { fontFamily: 'var(--font-code)', fontSize: 12, color: 'var(--muted)' };
const grid: React.CSSProperties = { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 16 };

export interface TokenInfo {
  name: string;
  usage: string;
}

function Swatch({ name, usage }: TokenInfo) {
  const value = useTokenValue(name);
  return (
    <div style={{ border: '1px solid var(--line)', borderRadius: 14, overflow: 'hidden', background: 'var(--surface)' }}>
      <div style={{ height: 64, background: `var(${name})`, borderBottom: '1px solid var(--line)' }} />
      <div style={{ padding: 12 }}>
        <div style={{ ...code, color: 'var(--text)' }}>{name}</div>
        <div style={code}>{value}</div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 6 }}>{usage}</div>
      </div>
    </div>
  );
}

export function Swatches({ tokens }: { tokens: TokenInfo[] }) {
  return (
    <div style={grid}>
      {tokens.map((t) => (
        <Swatch key={t.name} {...t} />
      ))}
    </div>
  );
}

export function TypeScale({ tokens }: { tokens: TokenInfo[] }) {
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {tokens.map((t) => (
        <TypeRow key={t.name} {...t} />
      ))}
    </div>
  );
}

function TypeRow({ name, usage }: TokenInfo) {
  const value = useTokenValue(name);
  return (
    <div style={{ display: 'flex', alignItems: 'baseline', gap: 20, borderBottom: '1px solid var(--line)', paddingBottom: 10 }}>
      <div style={{ width: 170, flex: 'none' }}>
        <div style={{ ...code, color: 'var(--text)' }}>{name}</div>
        <div style={code}>{value}</div>
      </div>
      <div style={{ fontSize: `var(${name})`, fontWeight: 500, lineHeight: 1.15 }}>{usage}</div>
    </div>
  );
}

export function FontSpecimen({ family, name }: { family: string; name: string }) {
  return (
    <div style={{ border: '1px solid var(--line)', borderRadius: 14, padding: 20, background: 'var(--surface)' }}>
      <div style={code}>{name}</div>
      <div style={{ fontFamily: family, fontSize: 40, margin: '8px 0', letterSpacing: '-0.02em' }}>Aa Bb Cc 0123</div>
      <div style={{ fontFamily: family, fontSize: 15, color: 'var(--muted)' }}>
        The quick brown fox jumps over the lazy dog.
      </div>
    </div>
  );
}

function SizedBox({ token, style, label }: { token: string; style: React.CSSProperties; label: string }) {
  const value = useTokenValue(token);
  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ ...style, background: 'color-mix(in srgb, var(--status-todo) 18%, transparent)', border: '1px solid color-mix(in srgb, var(--status-todo) 50%, transparent)' }} />
      <div style={{ ...code, color: 'var(--text)', marginTop: 8 }}>{token}</div>
      <div style={code}>{value || label}</div>
    </div>
  );
}

export function SpacingScale({ tokens }: { tokens: string[] }) {
  return (
    <div style={{ display: 'flex', gap: 20, alignItems: 'flex-end', flexWrap: 'wrap' }}>
      {tokens.map((t) => (
        <SizedBox key={t} token={t} label="" style={{ width: `var(${t})`, height: `var(${t})` }} />
      ))}
    </div>
  );
}

export function RadiusScale({ tokens }: { tokens: string[] }) {
  return (
    <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>
      {tokens.map((t) => (
        <SizedBox key={t} token={t} label="" style={{ width: 88, height: 88, borderRadius: `var(${t})` }} />
      ))}
    </div>
  );
}

export function ShadowScale({ tokens }: { tokens: string[] }) {
  return (
    <div style={{ display: 'flex', gap: 28, flexWrap: 'wrap' }}>
      {tokens.map((t) => (
        <div key={t} style={{ textAlign: 'center' }}>
          <div style={{ width: 160, height: 90, borderRadius: 18, background: 'var(--card)', border: '1px solid var(--line)', boxShadow: `var(${t})` }} />
          <div style={{ ...code, color: 'var(--text)', marginTop: 10 }}>{t}</div>
        </div>
      ))}
    </div>
  );
}

/** Hover a box to see its duration token animate a slide. */
export function MotionDemo({ tokens }: { tokens: string[] }) {
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      {tokens.map((t) => (
        <MotionRow key={t} token={t} />
      ))}
    </div>
  );
}

function MotionRow({ token }: { token: string }) {
  const [on, setOn] = useState(false);
  const value = useTokenValue(token);
  return (
    <div
      onMouseEnter={() => setOn(true)}
      onMouseLeave={() => setOn(false)}
      style={{ border: '1px solid var(--line)', borderRadius: 14, padding: 14, background: 'var(--surface)' }}
    >
      <div style={code}>
        <span style={{ color: 'var(--text)' }}>{token}</span> · {value} · hover to play
      </div>
      <div style={{ height: 8, marginTop: 12, borderRadius: 99, background: 'rgba(255,255,255,0.05)', position: 'relative' }}>
        <div
          style={{
            position: 'absolute',
            top: -4,
            left: on ? 'calc(100% - 16px)' : 0,
            width: 16,
            height: 16,
            borderRadius: '50%',
            background: 'var(--status-done)',
            transition: `left var(${token}) var(--ease-out)`,
          }}
        />
      </div>
    </div>
  );
}
