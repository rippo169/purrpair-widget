import React, { useState } from 'react';
import { ACTIVE_MOOD_IDS, ACTIVITIES, MOODS, ROOMS } from '../../theme/seasons';
import { ActivityId, MoodId, NudgeType } from '../../types';
import { useWidgetStore } from '../../store/useWidgetStore';
import { broadcastNudge } from '../../store/supabaseSync';

const MOOD_LIST = ACTIVE_MOOD_IDS.map((id) => MOODS[id]);
const ACTIVITY_LIST = Object.values(ACTIVITIES);

export const MoodView: React.FC = () => {
  const { partners, mySlot, moodLogs, darkMode, setMyMood, setMyActivity, setActiveTab } = useWidgetStore();
  const me = partners[mySlot];
  const other = partners[mySlot === 'partner_1' ? 'partner_2' : 'partner_1'];

  const [selectedMood, setSelectedMood] = useState<MoodId>(me.mood);
  const [status, setStatus] = useState(me.moodStatus);
  const [savedFlash, setSavedFlash] = useState(false);

  const partnerNeedsPeaceTreat = other.mood === 'mad' || other.mood === 'sulking';
  const otherAct = ACTIVITIES[other.activity || 'chilling'] || ACTIVITIES.chilling;
  const myAct = me.activity || 'chilling';

  const handleSaveMood = (e: React.FormEvent) => {
    e.preventDefault();
    setMyMood(selectedMood, status);
    setSavedFlash(true);
    setTimeout(() => setSavedFlash(false), 1500);
  };

  const handlePickActivity = (actId: ActivityId) => {
    setMyActivity(actId);
    if (actId === 'missing') {
      broadcastNudge('hug');
      setActiveTab('bento');
    }
  };

  const sendNudge = (type: NudgeType) => {
    broadcastNudge(type);
  };

  return (
    <div className="cozy-scroll" style={{ flex: 1, padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 11 }}>
      {/* Partner's Current Mood + Activity + 1-Tap Reactions */}
      <div className="pixel-card" style={{ padding: 11, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <div>
            <div className="pixel-font" style={{ fontSize: 10, color: 'var(--pp-text-muted)' }}>
              {other.nickname.toUpperCase()} RIGHT NOW
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 3, flexWrap: 'wrap' }}>
              <span style={{ fontSize: 15, fontWeight: 700 }}>
                {MOODS[other.mood]?.emoji} {MOODS[other.mood]?.label}
              </span>
              <span style={{ color: 'var(--pp-text-muted)' }}>|</span>
              <span className="pixel-badge">
                {otherAct.emoji} {otherAct.label} ({ROOMS[otherAct.room].label})
              </span>
            </div>
            {other.moodStatus && (
              <div style={{ fontSize: 12, color: 'var(--pp-text-muted)', marginTop: 2 }}>{other.moodStatus}</div>
            )}
          </div>

          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button className="pixel-btn" onClick={() => sendNudge('heart')} title="Send Heart">
              💖 Heart
            </button>
            <button className="pixel-btn" onClick={() => sendNudge('hug')} title="Send Hug">
              🫂 Hug
            </button>
            <button className="pixel-btn" onClick={() => sendNudge('pet')} title="Pet Cat">
              🐾 Pet
            </button>
            <button className="pixel-btn" onClick={() => sendNudge('coffee')} title="Send Drink">
              ☕ Tea
            </button>
          </div>
        </div>

        {partnerNeedsPeaceTreat && (
          <button
            className="pixel-btn pixel-btn-primary"
            onClick={() => sendNudge('treat')}
            style={{ width: '100%', padding: '7px 10px' }}
          >
            🐟 GIVE {other.nickname.toUpperCase()} A PEACE TREAT &amp; APOLOGIZE
          </button>
        )}
      </div>

      {/* Split Mood (Left) | Activity & Room (Right) */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: 10, alignItems: 'start' }}>
        {/* LEFT COLUMN: MOOD */}
        <form onSubmit={handleSaveMood} className="pixel-card" style={{ padding: 11, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="pixel-font" style={{ fontSize: 10.5, color: 'var(--pp-accent)' }}>
            🎭 MY MOOD
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
            {MOOD_LIST.map((m) => (
              <button
                key={m.id}
                type="button"
                className={`pixel-btn ${selectedMood === m.id ? 'pixel-btn-primary' : ''}`}
                onClick={() => setSelectedMood(m.id)}
                style={{ flexDirection: 'column', padding: '7px 4px', gap: 2 }}
              >
                <span style={{ fontSize: 16 }}>{m.emoji}</span>
                <span style={{ fontSize: 10 }}>{m.label}</span>
              </button>
            ))}
          </div>

          <input
            className="pixel-input"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            placeholder="Short status..."
            maxLength={50}
          />
          <button type="submit" className="pixel-btn pixel-btn-primary">
            {savedFlash ? '✓ MOOD SAVED' : 'UPDATE MOOD'}
          </button>
        </form>

        {/* RIGHT COLUMN: ACTIVITY & ROOM */}
        <div className="pixel-card" style={{ padding: 11, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div className="pixel-font" style={{ fontSize: 10.5, color: 'var(--pp-accent2)' }}>
            🏠 MY ACTIVITY (MOVES CAT)
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 6 }}>
            {ACTIVITY_LIST.map((act) => (
              <button
                key={act.id}
                type="button"
                className={`pixel-btn ${myAct === act.id ? 'pixel-btn-primary' : ''}`}
                onClick={() => handlePickActivity(act.id)}
                style={{
                  flexDirection: 'column',
                  padding: '6px 4px',
                  gap: 1,
                }}
              >
                <span style={{ fontSize: 15 }}>{act.emoji}</span>
                <span style={{ fontSize: 10 }}>{act.label}</span>
                <span style={{ fontSize: 8.5, opacity: 0.75 }}>{ROOMS[act.room].label}</span>
              </button>
            ))}
          </div>

          <div style={{ fontSize: 10.5, color: 'var(--pp-text-muted)' }}>
            Tip: Tapping <strong>🫂 Missing You</strong> sends your cat straight to hug your partner!
          </div>
        </div>
      </div>

      {/* Mood History Log */}
      <div className="pixel-card" style={{ padding: 11, flex: 1 }}>
        <div className="pixel-font" style={{ fontSize: 10.5, marginBottom: 7, color: 'var(--pp-accent2)' }}>
          📖 RECENT MOOD HISTORY
        </div>
        {moodLogs.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--pp-text-muted)' }}>
            Update your mood above to start your couple mood timeline!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {moodLogs.slice(0, 15).map((log) => {
              const m = MOODS[log.mood] || MOODS.happy;
              const who = partners[log.partnerSlot]?.nickname || 'Partner';
              const dt = new Date(log.createdAt);
              return (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '5px 8px',
                    borderRadius: 7,
                    background: 'rgba(var(--pp-bg-shell), 0.5)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 15 }}>{m.emoji}</span>
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700 }}>
                        {who} · <span style={{ color: darkMode ? m.color : m.lightColor }}>{m.label}</span>
                      </div>
                      {log.status && <div style={{ fontSize: 11, color: 'var(--pp-text-muted)' }}>{log.status}</div>}
                    </div>
                  </div>
                  <div style={{ fontSize: 10, color: 'var(--pp-text-muted)' }}>
                    {dt.toLocaleDateString([], { month: 'short', day: 'numeric' })}{' '}
                    {dt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
