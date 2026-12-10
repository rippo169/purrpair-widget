import React, { useEffect, useState } from 'react';
import { AlarmTarget, ChimePreset } from '../../types';
import { useWidgetStore } from '../../store/useWidgetStore';
import { playPresetOnce, startAlarmPlayback, stopAlarmPlayback } from '../../utils/soundEngine';

const PRESETS: { id: ChimePreset; label: string }[] = [
  { id: 'sakura-bell', label: '🌸 Sakura Bell' },
  { id: 'cozy-musicbox', label: '🎵 Cozy Musicbox' },
  { id: 'pixel-dawn', label: '👾 8-Bit Pixel Dawn' },
  { id: 'gentle-lofi', label: '🌙 Gentle Lo-Fi Chime' },
];

const DAY_LABELS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export const AlarmsAndFocusView: React.FC = () => {
  const {
    alarms,
    partners,
    mySlot,
    focusSession,
    ringingAlarmId,
    addAlarm,
    updateAlarm,
    deleteAlarm,
    setRingingAlarm,
    startFocus,
    stopFocus,
    toggleDnd,
  } = useWidgetStore();

  // Focus timer local clock tick
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [focusMins, setFocusMins] = useState(25);
  const [coupleSyncFocus, setCoupleSyncFocus] = useState(true);
  const [focusLabel, setFocusLabel] = useState('');

  // New alarm form
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('08:00');
  const [target, setTarget] = useState<AlarmTarget>('self');
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([]);
  const [soundType, setSoundType] = useState<'preset' | 'local'>('preset');
  const [presetId, setPresetId] = useState<ChimePreset>('sakura-bell');
  const [localFilePath, setLocalFilePath] = useState<string | undefined>(undefined);
  const [localFileName, setLocalFileName] = useState<string | undefined>(undefined);
  const [volume, setVolume] = useState(0.75);

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const me = partners[mySlot];
  const other = partners[mySlot === 'partner_1' ? 'partner_2' : 'partner_1'];

  const remainingSec =
    focusSession.isRunning && focusSession.endsAt
      ? Math.max(0, Math.floor((new Date(focusSession.endsAt).getTime() - nowMs) / 1000))
      : focusMins * 60;
  const focusClock = `${String(Math.floor(remainingSec / 60)).padStart(2, '0')}:${String(
    remainingSec % 60
  ).padStart(2, '0')}`;

  const toggleDay = (d: number) => {
    setDaysOfWeek((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  };

  const handlePickSong = async () => {
    if (!window.purrpairAPI) return;
    const picked = await window.purrpairAPI.pickAudioFile();
    if (picked) {
      setSoundType('local');
      setLocalFilePath(picked.path);
      setLocalFileName(picked.name);
    }
  };

  const handlePreview = async () => {
    if (soundType === 'local' && localFilePath) {
      await startAlarmPlayback({ soundType: 'local', presetId, localFilePath, volume });
      setTimeout(() => stopAlarmPlayback(), 4500);
    } else {
      playPresetOnce(presetId, volume);
    }
  };

  const handleCreateAlarm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addAlarm({
      title: title.trim(),
      time,
      daysOfWeek,
      enabled: true,
      target,
      soundType,
      presetId,
      localFilePath,
      localFileName,
      volume,
    });
    setTitle('');
  };

  return (
    <div className="cozy-scroll" style={{ flex: 1, padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Couple Focus / Pomodoro Card */}
      <div className="pixel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="pixel-font" style={{ fontSize: 10, color: 'var(--pp-accent)' }}>
            🍅 COUPLE FOCUS / POMODORO
          </span>
          <span className="pixel-badge">
            {focusSession.isRunning ? '📚 CATS WEARING GLASSES' : 'READY TO STUDY'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
          <div className="pixel-font" style={{ fontSize: 28, color: 'var(--pp-accent2)' }}>
            {focusClock}
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {!focusSession.isRunning ? (
              <>
                {[25, 50, 15].map((m) => (
                  <button
                    key={m}
                    type="button"
                    className={`pixel-btn ${focusMins === m ? 'pixel-btn-primary' : ''}`}
                    onClick={() => setFocusMins(m)}
                  >
                    {m}m
                  </button>
                ))}
                <button
                  type="button"
                  className="pixel-btn pixel-btn-primary"
                  onClick={() => startFocus(focusMins, 'focus', coupleSyncFocus, focusLabel.trim() || undefined)}
                >
                  ▶ START
                </button>
              </>
            ) : (
              <button type="button" className="pixel-btn" onClick={stopFocus}>
                ⏹ STOP SESSION
              </button>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <input
            className="pixel-input"
            style={{ flex: 1, minWidth: 160 }}
            value={focusLabel}
            onChange={(e) => setFocusLabel(e.target.value)}
            placeholder="What are you focusing on? (optional)"
          />
          <label style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={coupleSyncFocus}
              onChange={(e) => setCoupleSyncFocus(e.target.checked)}
            />
            Sync with {other.nickname}
          </label>
        </div>
      </div>

      {/* Ringing Alarm Controls (inline fallback) */}
      {ringingAlarmId && (
        <div
          className="pixel-card"
          style={{
            padding: 10,
            borderColor: 'var(--pp-border-bright)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <span className="pixel-font" style={{ fontSize: 10, color: 'var(--pp-accent)' }}>
            🔔 ALARM RINGING!
          </span>
          <button
            className="pixel-btn pixel-btn-primary"
            onClick={() => {
              stopAlarmPlayback();
              setRingingAlarm(null);
              window.purrpairAPI?.closeAlarmToast();
            }}
          >
            DISMISS
          </button>
        </div>
      )}

      {/* Alarm Builder */}
      <form onSubmit={handleCreateAlarm} className="pixel-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 9 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="pixel-font" style={{ fontSize: 10, color: 'var(--pp-accent)' }}>
            🔔 NEW ALARM / REMINDER
          </span>
          <button
            type="button"
            className={`pixel-btn ${me.dndEnabled ? 'pixel-btn-primary' : ''}`}
            onClick={toggleDnd}
            title="Mute incoming partner reminders while focusing"
          >
            {me.dndEnabled ? '🔕 DND ON' : '🔔 DND OFF'}
          </button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 130px', gap: 7 }}>
          <input
            className="pixel-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Alarm label (e.g. Morning class, Date night!)"
          />
          <input type="time" className="pixel-input" value={time} onChange={(e) => setTime(e.target.value)} />
          <select
            className="pixel-select"
            value={target}
            onChange={(e) => setTarget(e.target.value as AlarmTarget)}
          >
            <option value="self">Only Me</option>
            <option value="both">💕 Both of Us</option>
            <option value="partner">💌 For {other.nickname}</option>
          </select>
        </div>

        {/* Repeat Days */}
        <div style={{ display: 'flex', gap: 4, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 11, color: 'var(--pp-text-muted)', marginRight: 4 }}>Repeat:</span>
          {DAY_LABELS.map((lbl, idx) => (
            <button
              key={lbl}
              type="button"
              className={`pixel-btn ${daysOfWeek.includes(idx) ? 'pixel-btn-primary' : ''}`}
              style={{ padding: '3px 7px', fontSize: 9 }}
              onClick={() => toggleDay(idx)}
            >
              {lbl}
            </button>
          ))}
          <span style={{ fontSize: 10.5, color: 'var(--pp-text-muted)', marginLeft: 4 }}>
            {daysOfWeek.length === 0 ? '(One-time)' : ''}
          </span>
        </div>

        {/* Audio Source: Built-in Chime or Pick Any Song File */}
        <div style={{ display: 'flex', gap: 7, flexWrap: 'wrap', alignItems: 'center' }}>
          <select
            className="pixel-select"
            style={{ width: 170 }}
            value={soundType === 'preset' ? presetId : 'local'}
            onChange={(e) => {
              if (e.target.value === 'local') {
                handlePickSong();
              } else {
                setSoundType('preset');
                setPresetId(e.target.value as ChimePreset);
              }
            }}
          >
            {PRESETS.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
            <option value="local">🎵 Custom Song File...</option>
          </select>

          <button type="button" className="pixel-btn" onClick={handlePickSong}>
            📂 PICK SONG (.mp3/.wav)
          </button>

          <button type="button" className="pixel-btn" onClick={handlePreview}>
            ▶ TEST
          </button>

          <button type="submit" className="pixel-btn pixel-btn-primary" style={{ marginLeft: 'auto' }}>
            + SAVE ALARM
          </button>
        </div>

        {soundType === 'local' && localFileName && (
          <div style={{ fontSize: 11, color: 'var(--pp-accent2)' }}>
            🎵 Selected Song: <strong>{localFileName}</strong>
          </div>
        )}

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: 'var(--pp-text-muted)' }}>
          <span>Volume</span>
          <input
            type="range"
            min={0.1}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            style={{ width: 110 }}
          />
          <span>{Math.round(volume * 100)}%</span>
        </div>
      </form>

      {/* Active Alarms List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
        {alarms.length === 0 ? (
          <div className="pixel-card" style={{ padding: 14, textAlign: 'center', fontSize: 12, color: 'var(--pp-text-muted)' }}>
            No alarms set yet — add a daily reminder or pick your favorite wake-up song above!
          </div>
        ) : (
          alarms.map((a) => (
            <div
              key={a.id}
              className="pixel-card"
              style={{
                padding: '8px 11px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                opacity: a.enabled ? 1 : 0.55,
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="pixel-font" style={{ fontSize: 16, color: 'var(--pp-accent)' }}>
                    {a.time}
                  </span>
                  <span style={{ fontSize: 13, fontWeight: 800 }}>{a.title}</span>
                  <span className="pixel-badge">
                    {a.target === 'self' ? 'ME' : a.target === 'both' ? '💕 BOTH' : `💌 ${other.nickname}`}
                  </span>
                </div>
                <div style={{ fontSize: 11, color: 'var(--pp-text-muted)', marginTop: 2 }}>
                  {a.soundType === 'local' && a.localFileName
                    ? `🎵 ${a.localFileName}`
                    : PRESETS.find((p) => p.id === a.presetId)?.label || 'Chime'}{' '}
                  · {a.daysOfWeek.length === 0 ? 'Once' : a.daysOfWeek.map((d) => DAY_LABELS[d]).join(', ')}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <button
                  className={`pixel-btn ${a.enabled ? 'pixel-btn-primary' : ''}`}
                  onClick={() => updateAlarm(a.id, { enabled: !a.enabled })}
                >
                  {a.enabled ? 'ON' : 'OFF'}
                </button>
                <button className="pixel-btn pixel-btn-ghost" onClick={() => deleteAlarm(a.id)}>
                  ✕
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
