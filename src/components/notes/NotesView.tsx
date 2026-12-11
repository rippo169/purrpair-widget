import React, { useEffect, useRef, useState } from 'react';
import { CoupleNote } from '../../types';
import { useWidgetStore } from '../../store/useWidgetStore';
import { broadcastDoodleClear, broadcastDoodleStroke, subscribeLiveDoodle } from '../../store/supabaseSync';

const NOTE_COLORS: { id: CoupleNote['colorTheme']; label: string; bg: string; border: string }[] = [
  { id: 'sakura', label: 'Sakura', bg: 'rgba(255, 166, 201, 0.18)', border: '#ff9ec4' },
  { id: 'butter', label: 'Butter', bg: 'rgba(254, 240, 138, 0.16)', border: '#fde047' },
  { id: 'mint', label: 'Mint', bg: 'rgba(134, 239, 172, 0.16)', border: '#6ee7b7' },
  { id: 'lavender', label: 'Lavender', bg: 'rgba(196, 181, 253, 0.16)', border: '#c4b5fd' },
  { id: 'peach', label: 'Peach', bg: 'rgba(253, 186, 116, 0.16)', border: '#fdba74' },
];

const PEN_COLORS = ['#fff5f7', '#ff8fb8', '#fde047', '#7dd3fc', '#6ee7b7', '#ff964f', '#1e1b2e'];

export const NotesView: React.FC = () => {
  const { notes, partners, addNote, togglePinNote, deleteNote } = useWidgetStore();

  const [mode, setMode] = useState<'text' | 'doodle'>('text');
  const [text, setText] = useState('');
  const [colorTheme, setColorTheme] = useState<CoupleNote['colorTheme']>('sakura');

  // Mini Live Doodle Canvas state
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);
  const lastPtRef = useRef<{ x: number; y: number } | null>(null);
  const [penColor, setPenColor] = useState('#ff8fb8');
  const [penSize, setPenSize] = useState(4);
  const [livePartnerDrawing, setLivePartnerDrawing] = useState(false);

  // Receive live collaborative strokes from partner
  useEffect(() => {
    return subscribeLiveDoodle((evt) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (evt.type === 'clear') {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      const s = evt.stroke;
      ctx.strokeStyle = s.color;
      ctx.lineWidth = s.size;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(s.x1, s.y1);
      ctx.lineTo(s.x2, s.y2);
      ctx.stroke();
      setLivePartnerDrawing(true);
      setTimeout(() => setLivePartnerDrawing(false), 1800);
    });
  }, []);

  const getCanvasCoords = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const pt = getCanvasCoords(e);
    lastPtRef.current = pt;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || !canvasRef.current || !lastPtRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    const nextPt = getCanvasCoords(e);
    const prevPt = lastPtRef.current;
    ctx.strokeStyle = penColor;
    ctx.lineWidth = penSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(prevPt.x, prevPt.y);
    ctx.lineTo(nextPt.x, nextPt.y);
    ctx.stroke();

    broadcastDoodleStroke({
      x1: Math.round(prevPt.x),
      y1: Math.round(prevPt.y),
      x2: Math.round(nextPt.x),
      y2: Math.round(nextPt.y),
      color: penColor,
      size: penSize,
    });
    lastPtRef.current = nextPt;
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
    lastPtRef.current = null;
  };

  const clearCanvas = (syncClear = true) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
    if (syncClear) broadcastDoodleClear();
  };

  const handlePostText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    addNote({ noteType: 'text', content: text.trim(), colorTheme });
    setText('');
  };

  const handlePostDoodle = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    addNote({ noteType: 'doodle', content: dataUrl, colorTheme });
    clearCanvas();
  };

  const sortedNotes = [...notes].sort((a, b) => Number(b.isPinned) - Number(a.isPinned));

  return (
    <div className="cozy-scroll" style={{ flex: 1, padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Composer Card */}
      <div className="pixel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className={`pixel-btn ${mode === 'text' ? 'pixel-btn-primary' : ''}`}
              onClick={() => setMode('text')}
            >
              📝 STICKY NOTE
            </button>
            <button
              className={`pixel-btn ${mode === 'doodle' ? 'pixel-btn-primary' : ''}`}
              onClick={() => setMode('doodle')}
            >
              🎨 LIVE DOODLE
            </button>
          </div>
          <div style={{ display: 'flex', gap: 5 }}>
            {NOTE_COLORS.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setColorTheme(c.id)}
                title={c.label}
                style={{
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  background: c.border,
                  border: colorTheme === c.id ? '2px solid #ffffff' : '2px solid transparent',
                  cursor: 'pointer',
                }}
              />
            ))}
          </div>
        </div>

        {mode === 'text' ? (
          <form onSubmit={handlePostText} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <textarea
              className="pixel-textarea"
              rows={3}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Leave a sweet note on your partner's desktop..."
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <button type="submit" className="pixel-btn pixel-btn-primary">
                💌 SEND TO HOMESCREEN
              </button>
            </div>
          </form>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11 }}>
              <span style={{ color: 'var(--pp-text-muted)' }}>
                🟢 Live canvas: draw together in real time, then click Post Doodle to save!
              </span>
              {livePartnerDrawing && <span className="pixel-badge">✏️ PARTNER DRAWING...</span>}
            </div>
            <canvas
              ref={canvasRef}
              width={460}
              height={160}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerLeave={handlePointerUp}
              style={{
                width: '100%',
                height: 145,
                background: 'rgba(15, 12, 24, 0.72)',
                borderRadius: 8,
                border: '2px dashed var(--pp-border)',
                cursor: 'crosshair',
                touchAction: 'none',
              }}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
              <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
                {PEN_COLORS.map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setPenColor(col)}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: 4,
                      background: col,
                      border: penColor === col ? '2px solid var(--pp-accent)' : '1px solid #64748b',
                      cursor: 'pointer',
                    }}
                  />
                ))}
                <input
                  type="range"
                  min={2}
                  max={10}
                  value={penSize}
                  onChange={(e) => setPenSize(Number(e.target.value))}
                  style={{ width: 60 }}
                  title="Brush Size"
                />
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button type="button" className="pixel-btn" onClick={() => clearCanvas(true)}>
                  CLEAR
                </button>
                <button type="button" className="pixel-btn pixel-btn-primary" onClick={handlePostDoodle}>
                  🎨 POST DOODLE
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Memory Box Archive */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="pixel-font" style={{ fontSize: 10, color: 'var(--pp-accent2)' }}>
          📦 MEMORY BOX ARCHIVE ({notes.length})
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
          {sortedNotes.map((n) => {
            const theme = NOTE_COLORS.find((c) => c.id === n.colorTheme) || NOTE_COLORS[0];
            const author = partners[n.authorSlot]?.nickname || 'Partner';
            return (
              <div
                key={n.id}
                className="pixel-card"
                style={{
                  padding: 10,
                  background: theme.bg,
                  borderColor: n.isPinned ? theme.border : undefined,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="pixel-font" style={{ fontSize: 8.5, color: theme.border }}>
                    {n.isPinned ? '📌 ' : ''}
                    {author.toUpperCase()}
                  </span>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button
                      className="pixel-btn pixel-btn-ghost"
                      style={{ fontSize: 10, padding: '2px 5px' }}
                      onClick={() => togglePinNote(n.id)}
                      title="Pin to top"
                    >
                      📌
                    </button>
                    <button
                      className="pixel-btn pixel-btn-ghost"
                      style={{ fontSize: 10, padding: '2px 5px' }}
                      onClick={() => deleteNote(n.id)}
                      title="Delete note"
                    >
                      ✕
                    </button>
                  </div>
                </div>
                {n.noteType === 'doodle' ? (
                  <img
                    src={n.content}
                    alt="Doodle note"
                    style={{ width: '100%', maxHeight: 110, objectFit: 'contain', borderRadius: 6 }}
                  />
                ) : (
                  <div style={{ fontSize: 12.5, lineHeight: 1.4, whiteSpace: 'pre-wrap' }}>{n.content}</div>
                )}
                <div style={{ fontSize: 10, color: 'var(--pp-text-muted)' }}>
                  {new Date(n.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })} ·{' '}
                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
