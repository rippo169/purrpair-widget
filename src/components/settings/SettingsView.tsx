import React, { useEffect, useState } from 'react';
import { CAT_STYLES, SEASONS } from '../../theme/seasons';
import { CatStyleId, SeasonId, SkyMode } from '../../types';
import { useWidgetStore } from '../../store/useWidgetStore';
import { connectSupabase, disconnectSupabase } from '../../store/supabaseSync';

const SEASON_LIST = Object.values(SEASONS);
const CAT_KEYS = Object.keys(CAT_STYLES) as CatStyleId[];

export const SettingsView: React.FC = () => {
  const {
    mySlot,
    partners,
    personalSeason,
    sharedSeason,
    syncSeasonEnabled,
    skyMode,
    darkMode,
    opacity,
    isAlwaysOnTop,
    anniversaryDate,
    milestones,
    supabaseCreds,
    syncStatus,
    syncError,
    setSeason,
    setSkyMode,
    setSyncSeasonEnabled,
    setDarkMode,
    setOpacity,
    setAlwaysOnTop,
    updateMyProfile,
    setAnniversaryDate,
    addMilestone,
    deleteMilestone,
    setSupabaseCreds,
  } = useWidgetStore();

  const me = partners[mySlot];
  const activeSeason = syncSeasonEnabled ? sharedSeason : personalSeason;

  const [autoStart, setAutoStart] = useState(false);
  const [monitorLabel, setMonitorLabel] = useState('Primary Monitor');
  const [appVersion, setAppVersion] = useState('1.0.0');
  const [updateStatus, setUpdateStatus] = useState<{ status: string; message?: string } | null>(null);
  const [showAdvancedSync, setShowAdvancedSync] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDate, setMsDate] = useState('');
  const [msYearly, setMsYearly] = useState(true);

  const [sbUrl, setSbUrl] = useState(supabaseCreds.supabaseUrl);
  const [sbKey, setSbKey] = useState(supabaseCreds.supabaseAnonKey);
  const [roomCode, setRoomCode] = useState(supabaseCreds.roomCode || 'COZY-01');

  useEffect(() => {
    window.purrpairAPI?.getAutoStart().then(setAutoStart);
    window.purrpairAPI?.getMonitorLabel().then(setMonitorLabel);
    window.purrpairAPI?.getAppVersion().then(setAppVersion);
    return window.purrpairAPI?.onUpdaterStatus((payload) => {
      setUpdateStatus(payload);
    });
  }, []);

  const handleCheckUpdates = async () => {
    setUpdateStatus({ status: 'checking', message: 'Checking...' });
    const res = await window.purrpairAPI?.checkForUpdates();
    if (res) setUpdateStatus(res);
  };

  const handleCycleMonitor = async () => {
    const label = await window.purrpairAPI?.cycleMonitor();
    if (label) setMonitorLabel(label);
  };

  const handleToggleAutoStart = async () => {
    const next = !autoStart;
    const result = await window.purrpairAPI?.setAutoStart(next);
    setAutoStart(Boolean(result));
  };

  const handleConnectSync = async (e: React.FormEvent) => {
    e.preventDefault();
    const creds = {
      supabaseUrl: sbUrl.trim(),
      supabaseAnonKey: sbKey.trim(),
      roomCode: roomCode.trim().toUpperCase(),
    };
    setSupabaseCreds(creds);
    await connectSupabase(creds);
    setShowAdvancedSync(false);
  };

  const handleAddMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msTitle.trim() || !msDate) return;
    addMilestone(msTitle.trim(), msDate, msYearly);
    setMsTitle('');
    setMsDate('');
  };

  return (
    <div className="cozy-scroll" style={{ flex: 1, padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* 4-Season Pixel Theme */}
      <div className="pixel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div className="pixel-font" style={{ fontSize: 11, color: 'var(--pp-accent)' }}>
          🌸 4-SEASON PIXEL THEME
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6 }}>
          {SEASON_LIST.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`pixel-btn ${activeSeason === s.id ? 'pixel-btn-primary' : ''}`}
              onClick={() => setSeason(s.id as SeasonId)}
              style={{ flexDirection: 'column', padding: '7px 4px', gap: 3 }}
            >
              <span style={{ fontSize: 16 }}>{s.emoji}</span>
              <span style={{ fontSize: 10 }}>{s.label.split(' ')[1] || s.label}</span>
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', fontSize: 12.5 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={syncSeasonEnabled}
              onChange={(e) => setSyncSeasonEnabled(e.target.checked)}
            />
            Sync season across both laptops
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
            <input type="checkbox" checked={darkMode} onChange={(e) => setDarkMode(e.target.checked)} />
            Cozy Dark Mode
          </label>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', fontSize: 12 }}>
          <span style={{ color: 'var(--pp-text-muted)' }}>Window Sky:</span>
          {(['auto', 'sunrise', 'day', 'sunset', 'night'] as SkyMode[]).map((m) => (
            <button
              key={m}
              type="button"
              className={`pixel-btn ${skyMode === m ? 'pixel-btn-primary' : ''}`}
              style={{ padding: '3px 7px', fontSize: 10.5 }}
              onClick={() => setSkyMode(m)}
            >
              {m === 'auto' ? '🕒 Auto' : m === 'sunrise' ? '🌅 Sunrise' : m === 'day' ? '☀️ Day' : m === 'sunset' ? '🌇 Sunset' : '🌙 Night'}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--pp-text-muted)' }}>
          <span>Wallpaper Opacity</span>
          <input
            type="range"
            min={0.6}
            max={1}
            step={0.02}
            value={opacity}
            onChange={(e) => setOpacity(Number(e.target.value))}
            style={{ width: 130 }}
          />
          <span>{Math.round(opacity * 100)}%</span>
        </div>
      </div>

      {/* Desktop Pinning & Profile */}
      <div className="pixel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="pixel-font" style={{ fontSize: 11, color: 'var(--pp-accent)' }}>
          🖥️ WINDOWS DESKTOP &amp; PROFILE
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`pixel-btn ${isAlwaysOnTop ? 'pixel-btn-primary' : ''}`}
            onClick={() => setAlwaysOnTop(!isAlwaysOnTop)}
          >
            {isAlwaysOnTop ? '📌 FLOATING ON TOP' : '🖥️ PINNED TO WALLPAPER'}
          </button>
          <button
            className={`pixel-btn ${autoStart ? 'pixel-btn-primary' : ''}`}
            onClick={handleToggleAutoStart}
          >
            {autoStart ? '✓ AUTO-START ON BOOT' : 'AUTO-START: OFF'}
          </button>
          <button
            className="pixel-btn"
            onClick={handleCycleMonitor}
            title="Switch which monitor's right corner the widget stays pinned to"
          >
            📺 {monitorLabel}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 7, marginTop: 4 }}>
          <div>
            <label className="pixel-font" style={{ fontSize: 9.5, color: 'var(--pp-text-muted)' }}>
              YOUR NAME
            </label>
            <input
              className="pixel-input"
              style={{ marginTop: 3 }}
              value={me.nickname}
              onChange={(e) => updateMyProfile({ nickname: e.target.value })}
            />
          </div>
          <div>
            <label className="pixel-font" style={{ fontSize: 9.5, color: 'var(--pp-text-muted)' }}>
              YOUR PIXEL CAT
            </label>
            <select
              className="pixel-select"
              style={{ marginTop: 3 }}
              value={me.catStyle}
              onChange={(e) => updateMyProfile({ catStyle: e.target.value as CatStyleId })}
            >
              {CAT_KEYS.map((k) => (
                <option key={k} value={k}>
                  {CAT_STYLES[k].label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="pixel-font" style={{ fontSize: 9.5, color: 'var(--pp-text-muted)' }}>
              ANNIVERSARY
            </label>
            <input
              type="date"
              className="pixel-input"
              style={{ marginTop: 3 }}
              value={anniversaryDate}
              onChange={(e) => setAnniversaryDate(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Special Milestones */}
      <div className="pixel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div className="pixel-font" style={{ fontSize: 11, color: 'var(--pp-accent)' }}>
          🎉 SPECIAL MILESTONES &amp; BIRTHDAYS
        </div>
        <form onSubmit={handleAddMilestone} style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          <input
            className="pixel-input"
            style={{ flex: 1, minWidth: 140 }}
            value={msTitle}
            onChange={(e) => setMsTitle(e.target.value)}
            placeholder="e.g. Her Birthday, Trip Day..."
          />
          <input
            type="date"
            className="pixel-input"
            style={{ width: 138 }}
            value={msDate}
            onChange={(e) => setMsDate(e.target.value)}
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12 }}>
            <input type="checkbox" checked={msYearly} onChange={(e) => setMsYearly(e.target.checked)} />
            Yearly
          </label>
          <button type="submit" className="pixel-btn pixel-btn-primary">
            + ADD
          </button>
        </form>
        {milestones.map((m) => (
          <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5 }}>
            <span>
              🎂 <strong>{m.title}</strong> ({m.date}) {m.recurringYearly ? '· Yearly' : ''}
            </span>
            <button className="pixel-btn pixel-btn-ghost" onClick={() => deleteMilestone(m.id)}>
              ✕
            </button>
          </div>
        ))}
      </div>

      {/* Clean Sync Status Card (hides technical Supabase fields unless Advanced is toggled) */}
      <div className="pixel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span className="pixel-font" style={{ fontSize: 11, color: 'var(--pp-accent)' }}>
              ☁️ COUPLE SYNC
            </span>
            <span className="pixel-badge">
              {syncStatus === 'connected'
                ? `🟢 LIVE SYNCED · ${supabaseCreds.roomCode || 'COZY-01'}`
                : syncStatus === 'connecting'
                ? '🟡 CONNECTING...'
                : syncStatus === 'error'
                ? '🔴 SYNC ERROR'
                : '⚪ LOCAL ONLY'}
            </span>
          </div>

          <button
            type="button"
            className="pixel-btn pixel-btn-ghost"
            style={{ fontSize: 10.5, color: 'var(--pp-text-muted)' }}
            onClick={() => setShowAdvancedSync(!showAdvancedSync)}
          >
            {showAdvancedSync ? 'Hide advanced ▴' : 'Advanced ▸'}
          </button>
        </div>

        {syncError && <div style={{ fontSize: 11.5, color: '#fb7185' }}>{syncError}</div>}

        {/* GitHub Auto-Update Bar */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
            paddingTop: 6,
            borderTop: '1px dashed var(--pp-border)',
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: 11.5, color: 'var(--pp-text-muted)' }}>
            App v{appVersion}
            {updateStatus?.message ? ` · ${updateStatus.message}` : ''}
          </span>
          {updateStatus?.status === 'ready' ? (
            <button
              type="button"
              className="pixel-btn pixel-btn-primary"
              onClick={() => window.purrpairAPI?.installUpdateNow()}
            >
              🔄 RESTART &amp; UPDATE
            </button>
          ) : (
            <button type="button" className="pixel-btn" onClick={handleCheckUpdates}>
              🔄 CHECK UPDATES
            </button>
          )}
        </div>

        {showAdvancedSync && (
          <form onSubmit={handleConnectSync} style={{ display: 'flex', flexDirection: 'column', gap: 7, marginTop: 4 }}>
            <input
              className="pixel-input"
              value={sbUrl}
              onChange={(e) => setSbUrl(e.target.value)}
              placeholder="Supabase Project URL"
            />
            <input
              className="pixel-input"
              type="password"
              value={sbKey}
              onChange={(e) => setSbKey(e.target.value)}
              placeholder="Supabase Anon Key"
            />
            <div style={{ display: 'flex', gap: 7 }}>
              <input
                className="pixel-input"
                style={{ width: 140 }}
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                placeholder="COZY-01"
              />
              <button type="submit" className="pixel-btn pixel-btn-primary">
                SAVE &amp; RECONNECT
              </button>
              {syncStatus === 'connected' && (
                <button type="button" className="pixel-btn" onClick={disconnectSupabase}>
                  DISCONNECT
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
