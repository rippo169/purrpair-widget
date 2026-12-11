import React, { useEffect, useState } from 'react';
import { ACTIVITIES, MOODS } from '../../theme/seasons';
import { useWidgetStore } from '../../store/useWidgetStore';
import { broadcastNudge } from '../../store/supabaseSync';
import { CoupleCatScene } from '../pixel/CoupleCatScene';

function computeDaysTogether(anniversaryDate: string): number {
  const start = new Date(`${anniversaryDate}T00:00:00`);
  const now = new Date();
  const diff = Math.floor((now.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

export const BentoHub: React.FC = () => {
  const {
    partners,
    mySlot,
    personalSeason,
    sharedSeason,
    syncSeasonEnabled,
    activeRoom,
    skyMode,
    darkMode,
    anniversaryDate,
    focusSession,
    pawCoins,
    placedDecor,
    recentNudges,
    notifications,
    setActiveTab,
    setActiveRoom,
    setSpeechBubble,
    markAllNotificationsRead,
  } = useWidgetStore();

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  const activeSeason = syncSeasonEnabled ? sharedSeason : personalSeason;
  const p1 = partners.partner_1;
  const p2 = partners.partner_2;
  const other = mySlot === 'partner_1' ? p2 : p1;
  const partnerNeedsPeaceTreat = other.mood === 'mad' || other.mood === 'sulking';

  const daysTogether = computeDaysTogether(anniversaryDate);
  const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dayStr = now.toLocaleDateString([], { weekday: 'long' });
  const dateStr = now.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="cozy-scroll"
      style={{ flex: 1, padding: '6px 10px 8px', display: 'flex', flexDirection: 'column', gap: 6 }}
    >
      {/* 1. Compact Day, Date & Days Together */}
      <div
        className="pixel-card"
        style={{ padding: '5px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
      >
        <div>
          <div className="pixel-font" style={{ fontSize: 18, lineHeight: 1.05, color: 'var(--pp-accent)' }}>
            {timeStr}
          </div>
          <div style={{ fontSize: 11.5, fontWeight: 600 }}>
            {dayStr} · <span style={{ color: 'var(--pp-text-muted)' }}>{dateStr}</span>
          </div>
        </div>
        <span className="pixel-badge">💕 DAY {daysTogether}</span>
      </div>

      {/* 2. Live 4-Room Pixel Apartment with Moving & Draggable Cats */}
      <CoupleCatScene
        partner1={p1}
        partner2={p2}
        mySlot={mySlot}
        activeRoom={activeRoom}
        season={activeSeason}
        skyMode={skyMode}
        darkMode={darkMode}
        isFocusing={focusSession.isRunning}
        pawCoins={pawCoins}
        placedDecor={placedDecor}
        recentNudges={recentNudges}
        onSelectRoom={setActiveRoom}
        onPetPartner={() => broadcastNudge(partnerNeedsPeaceTreat ? 'treat' : 'heart')}
        onOpenShop={() => setActiveTab('shop')}
        onSetSpeechBubble={setSpeechBubble}
      />

      {/* 3. Partner Cards with Split Mood | Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
        {[p1, p2].map((p) => {
          const moodInfo = MOODS[p.mood] || MOODS.happy;
          const actInfo = ACTIVITIES[p.activity || 'chilling'] || ACTIVITIES.chilling;
          const isMe = p.slot === mySlot;
          return (
            <div
              key={p.slot}
              className="pixel-card pixel-card-clickable"
              onClick={() => setActiveTab('moods')}
              style={{ padding: '5px 8px', display: 'flex', flexDirection: 'column', gap: 3 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="pixel-font" style={{ fontSize: 9.5, color: 'var(--pp-text-muted)' }}>
                  {p.nickname} {isMe ? '(YOU)' : ''}
                </span>
                <span style={{ fontSize: 13 }}>{moodInfo.emoji}</span>
              </div>

              {/* Split Mood | Activity pill row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: darkMode ? moodInfo.color : moodInfo.lightColor }}>
                  {moodInfo.label}
                </span>
                <span style={{ fontSize: 10, color: 'var(--pp-text-muted)' }}>|</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: actInfo.color }}>
                  {actInfo.emoji} {actInfo.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {partnerNeedsPeaceTreat && (
        <button
          className="pixel-btn pixel-btn-primary"
          onClick={() => broadcastNudge('treat')}
          style={{ width: '100%', padding: '6px 10px', fontSize: 11.5 }}
        >
          🐟 GIVE {other.nickname.toUpperCase()} A PEACE TREAT &amp; APOLOGIZE
        </button>
      )}

      {/* 4. Slim Compact Notifications Strip */}
      <div className="pixel-card" style={{ padding: '4px 8px', display: 'flex', flexDirection: 'column', gap: 3 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="pixel-font" style={{ fontSize: 9.5, color: 'var(--pp-accent2)' }}>
            🔔 {unreadCount > 0 ? `${unreadCount} NEW` : 'NOTIFICATIONS'}
          </span>
          {unreadCount > 0 && (
            <button
              className="pixel-btn pixel-btn-ghost"
              style={{ fontSize: 9.5, padding: '0px 5px' }}
              onClick={markAllNotificationsRead}
            >
              Clear
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div style={{ fontSize: 11, color: 'var(--pp-text-muted)' }}>No new notifications yet ✨</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {notifications.slice(0, 2).map((n) => (
              <div
                key={n.id}
                onClick={() => setActiveTab(n.tab)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 6,
                  padding: '2px 6px',
                  borderRadius: 5,
                  cursor: 'pointer',
                  background: n.read ? 'rgba(var(--pp-bg-shell), 0.35)' : 'var(--pp-accent-soft)',
                  border: n.read ? '1px solid transparent' : '1px solid var(--pp-border-bright)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                  <span style={{ fontSize: 11 }}>{n.icon}</span>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: n.read ? 500 : 700,
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {n.text}
                  </span>
                </div>
                <span style={{ fontSize: 9.5, color: 'var(--pp-text-muted)', whiteSpace: 'nowrap' }}>
                  {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
