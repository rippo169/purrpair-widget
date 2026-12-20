import React, { useEffect } from 'react';
import { SEASONS } from './theme/seasons';
import { ActiveTab, SeasonId } from './types';
import { getTodayStr, useWidgetStore } from './store/useWidgetStore';
import { connectSupabase } from './store/supabaseSync';
import { playPresetOnce, startAlarmPlayback, stopAlarmPlayback } from './utils/soundEngine';
import { OnboardingModal } from './components/settings/OnboardingModal';
import { BentoHub } from './components/bento/BentoHub';
import { MoodView } from './components/moods/MoodView';
import { NotesView } from './components/notes/NotesView';
import { DailyQuestionView } from './components/questions/DailyQuestionView';
import { DatePlannerView } from './components/dates/DatePlannerView';
import { ScheduleView } from './components/schedule/ScheduleView';
import { AlarmsAndFocusView } from './components/alarms/AlarmsAndFocusView';
import { AlarmToastWindow } from './components/alarms/AlarmToastWindow';
import { SettingsView } from './components/settings/SettingsView';
import { ShopView } from './components/shop/ShopView';
import { PixelCat } from './components/pixel/PixelCat';

const SEASON_ORDER: SeasonId[] = ['spring', 'summer', 'autumn', 'winter'];

const NAV_TABS: { id: ActiveTab; icon: string; label: string }[] = [
  { id: 'bento', icon: '🏠', label: 'Home' },
  { id: 'schedule', icon: '📅', label: 'Plan' },
  { id: 'notes', icon: '💌', label: 'Notes' },
  { id: 'question', icon: '💬', label: 'Daily' },
  { id: 'dates', icon: '🗓️', label: 'Dates' },
  { id: 'alarms', icon: '🔔', label: 'Focus' },
  { id: 'settings', icon: '⚙️', label: 'Theme' },
];

export const App: React.FC = () => {
  const isToastMode = new URLSearchParams(window.location.search).get('mode') === 'alarm-toast';

  const {
    hydrated,
    onboarded,
    mySlot,
    partners,
    activeTab,
    viewMode,
    isAlwaysOnTop,
    personalSeason,
    sharedSeason,
    syncSeasonEnabled,
    darkMode,
    opacity,
    supabaseCreds,
    syncStatus,
    focusSession,
    notifications,
    latestToast,
    hydrate,
    setActiveTab,
    setViewMode,
    setAlwaysOnTop,
    setSeason,
    toggleDnd,
    updateAlarm,
    setRingingAlarm,
    stopFocus,
    dismissToast,
  } = useWidgetStore();

  useEffect(() => {
    if (isToastMode) return;
    hydrate();
  }, [isToastMode, hydrate]);

  useEffect(() => {
    if (isToastMode || !hydrated || !onboarded) return;
    if (supabaseCreds.supabaseUrl && supabaseCreds.supabaseAnonKey && supabaseCreds.roomCode) {
      connectSupabase(supabaseCreds);
    }
  }, [
    isToastMode,
    hydrated,
    onboarded,
    mySlot,
    supabaseCreds.supabaseUrl,
    supabaseCreds.supabaseAnonKey,
    supabaseCreds.roomCode,
  ]);

  useEffect(() => {
    if (isToastMode || !window.purrpairAPI) return;
    const unsubPin = window.purrpairAPI.onTrayTogglePin((pinned) => {
      useWidgetStore.setState({ isAlwaysOnTop: pinned });
    });
    const unsubDnd = window.purrpairAPI.onTrayToggleDnd(() => {
      toggleDnd();
    });
    const unsubMode = window.purrpairAPI.onViewModeChanged((mode) => {
      useWidgetStore.setState({ viewMode: mode });
    });
    const unsubAlarm = window.purrpairAPI.onAlarmAction(({ action, alarmId }) => {
      stopAlarmPlayback();
      setRingingAlarm(null);
      if (action === 'snooze-5' || action === 'snooze-10') {
        const mins = action === 'snooze-5' ? 5 : 10;
        const snoozedUntil = new Date(Date.now() + mins * 60 * 1000).toISOString();
        updateAlarm(alarmId, { snoozedUntil });
      }
    });
    return () => {
      unsubPin();
      unsubDnd();
      unsubMode();
      unsubAlarm();
    };
  }, [isToastMode, toggleDnd, setRingingAlarm, updateAlarm]);

  useEffect(() => {
    if (isToastMode || !hydrated) return;

    const tick = () => {
      const state = useWidgetStore.getState();
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const hhmm = `${hh}:${mm}`;
      const day = now.getDay();
      const triggerKey = `${getTodayStr()}-${hhmm}`;
      const me = state.partners[state.mySlot];

      if (state.focusSession.isRunning && state.focusSession.endsAt) {
        if (now.getTime() >= new Date(state.focusSession.endsAt).getTime()) {
          playPresetOnce('sakura-bell', 0.7);
          state.earnCoins(15);
          stopFocus();
          window.purrpairAPI?.showAlarmToast({
            alarmId: 'focus-done',
            title: 'Focus Session Complete! +15 🪙',
            subtitle: state.focusSession.linkedTaskTitle || 'Time for a cozy stretch break together!',
          });
        }
      }

      for (const alarm of state.alarms) {
        if (!alarm.enabled) continue;

        const isForMe =
          (alarm.target === 'self' && alarm.createdBy === state.mySlot) ||
          alarm.target === 'both' ||
          (alarm.target === 'partner' && alarm.createdBy !== state.mySlot);

        if (!isForMe) continue;
        if (me.dndEnabled && alarm.createdBy !== state.mySlot) continue;

        const snoozeDue = alarm.snoozedUntil && now.getTime() >= new Date(alarm.snoozedUntil).getTime();
        const dayMatches = alarm.daysOfWeek.length === 0 || alarm.daysOfWeek.includes(day);
        const timeMatches = alarm.time === hhmm && dayMatches && alarm.lastTriggeredKey !== triggerKey;

        if (snoozeDue || timeMatches) {
          state.updateAlarm(alarm.id, {
            lastTriggeredKey: triggerKey,
            snoozedUntil: undefined,
            enabled: alarm.daysOfWeek.length === 0 && !snoozeDue ? false : alarm.enabled,
          });
          state.setRingingAlarm(alarm.id);
          startAlarmPlayback({
            soundType: alarm.soundType,
            presetId: alarm.presetId,
            localFilePath: alarm.localFilePath,
            volume: alarm.volume,
          });
          const fromName =
            alarm.createdBy !== state.mySlot ? state.partners[alarm.createdBy]?.nickname : undefined;
          window.purrpairAPI?.showAlarmToast({
            alarmId: alarm.id,
            title: alarm.title,
            subtitle: `⏰ ${alarm.time}${alarm.soundType === 'local' && alarm.localFileName ? ` · 🎵 ${alarm.localFileName}` : ''}`,
            fromPartner: fromName,
          });
          break;
        }
      }
    };

    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isToastMode, hydrated, stopFocus]);

  if (isToastMode) {
    return <AlarmToastWindow />;
  }

  const activeSeason = syncSeasonEnabled ? sharedSeason : personalSeason;
  const palette = darkMode ? SEASONS[activeSeason].dark : SEASONS[activeSeason].light;

  const themeVars = {
    '--pp-bg-shell': palette.bgShell,
    '--pp-bg-card': palette.bgCard,
    '--pp-bg-card-alt': palette.bgCardAlt,
    '--pp-solid-bg': palette.solidBg,
    '--pp-border': palette.border,
    '--pp-border-bright': palette.borderBright,
    '--pp-accent': palette.accent,
    '--pp-accent-fg': palette.accentFg,
    '--pp-accent-soft': palette.accentSoft,
    '--pp-accent2': palette.accent2,
    '--pp-text': palette.text,
    '--pp-text-muted': palette.textMuted,
    '--pp-opacity': String(opacity),
    '--pp-color-scheme': darkMode ? 'dark' : 'light',
  } as React.CSSProperties;

  const cycleSeason = () => {
    const idx = SEASON_ORDER.indexOf(activeSeason);
    setSeason(SEASON_ORDER[(idx + 1) % SEASON_ORDER.length]);
  };

  const totalUnread = notifications.filter((n) => !n.read).length;

  const getTabUnread = (tabId: ActiveTab): number => {
    if (tabId === 'bento') {
      return notifications.filter((n) => !n.read && (n.tab === 'moods' || n.tab === 'bento')).length;
    }
    return notifications.filter((n) => !n.read && n.tab === tabId).length;
  };

  // Compact Mini-Icon Mode (displays partner's character + unread badge + online dot)
  if (hydrated && viewMode === 'mini') {
    const other = partners[mySlot === 'partner_1' ? 'partner_2' : 'partner_1'];
    return (
      <div
        className="mini-icon-shell"
        style={themeVars}
        onClick={() => setViewMode(activeTab === 'bento' ? 'compact' : 'expanded')}
        title={totalUnread > 0 ? `${totalUnread} new interaction(s) from ${other.nickname}!` : `${other.nickname} — click to open PurrPair`}
      >
        <PixelCat
          catStyle={other.catStyle}
          hat={other.catHat}
          mood={other.mood}
          season={activeSeason}
          isFocusing={focusSession.isRunning}
          size={46}
        />
        <span style={{ position: 'absolute', top: 4, left: 5, fontSize: 11, lineHeight: 1 }}>
          {SEASONS[activeSeason].emoji}
        </span>
        {totalUnread > 0 && (
          <span className="tab-notif-dot" style={{ top: 2, right: 2 }}>
            {totalUnread > 9 ? '9+' : totalUnread}
          </span>
        )}
        <span
          className={other.isOnline ? 'presence-dot-online' : 'presence-dot-offline'}
          style={{ position: 'absolute', bottom: 5, right: 6 }}
          title={other.isOnline ? `${other.nickname} is online` : `${other.nickname} is away`}
        />
      </div>
    );
  }

  return (
    <div className="widget-shell" style={themeVars}>
      {/* Pinned Pixel Title Bar */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '7px 10px 6px',
          borderBottom: '2px solid var(--pp-border)',
          background: 'rgba(var(--pp-bg-card), 0.78)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>{SEASONS[activeSeason].emoji}</span>
          <span className="pixel-font" style={{ fontSize: 13, color: 'var(--pp-accent)' }}>
            PURRPAIR
          </span>
          {syncStatus === 'connected' && (
            <span
              title="Live synced with partner"
              style={{
                width: 7,
                height: 7,
                borderRadius: 2,
                background: '#4ade80',
                display: 'inline-block',
              }}
            />
          )}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
          <button
            className="pixel-btn pixel-btn-ghost"
            onClick={cycleSeason}
            title={`Switch Season (${SEASONS[activeSeason].label})`}
          >
            {SEASONS[activeSeason].emoji}
          </button>
          <button
            className="pixel-btn pixel-btn-ghost"
            onClick={() => setAlwaysOnTop(!isAlwaysOnTop)}
            title={
              isAlwaysOnTop
                ? 'Floating Always on Top (click to pin to desktop wallpaper)'
                : 'Desktop Wallpaper Mode (click to float on top)'
            }
            style={{ color: isAlwaysOnTop ? 'var(--pp-accent)' : 'var(--pp-text-muted)' }}
          >
            {isAlwaysOnTop ? '📌' : '🖥️'}
          </button>
          <button
            className="pixel-btn pixel-btn-ghost"
            onClick={() => setViewMode(viewMode === 'expanded' ? 'compact' : 'expanded')}
            title={viewMode === 'expanded' ? 'Compact Home Size' : 'Expand Workspace'}
          >
            {viewMode === 'expanded' ? '↙' : '↗'}
          </button>
          <button
            className="pixel-btn pixel-btn-ghost"
            onClick={() => setViewMode('mini')}
            title="Shrink to Mini Icon (non-distracting mode)"
          >
            🐾
          </button>
        </div>
      </div>

      {/* Subtle In-Widget Popup Interaction Toast */}
      {latestToast && (
        <div
          onClick={() => {
            setActiveTab(latestToast.tab);
            dismissToast();
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            padding: '6px 10px',
            background: 'var(--pp-accent)',
            color: 'var(--pp-accent-fg)',
            fontSize: 12,
            fontWeight: 700,
            cursor: 'pointer',
            borderBottom: '2px solid var(--pp-border-bright)',
          }}
        >
          <span>
            {latestToast.icon} {latestToast.text}
          </span>
          <span style={{ fontSize: 10 }}>OPEN →</span>
        </div>
      )}

      {/* Main Content */}
      {!hydrated ? (
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span className="pixel-font" style={{ fontSize: 13, color: 'var(--pp-accent)' }}>
            LOADING COZY SPACE...
          </span>
        </div>
      ) : !onboarded ? (
        <OnboardingModal />
      ) : (
        <>
          {activeTab === 'bento' && <BentoHub />}
          {activeTab === 'moods' && <MoodView />}
          {activeTab === 'schedule' && <ScheduleView />}
          {activeTab === 'notes' && <NotesView />}
          {activeTab === 'question' && <DailyQuestionView />}
          {activeTab === 'dates' && <DatePlannerView />}
          {activeTab === 'alarms' && <AlarmsAndFocusView />}
          {activeTab === 'shop' && <ShopView />}
          {activeTab === 'settings' && <SettingsView />}

          {/* Bottom Pixel Navigation Bar with Popping Per-Tab Notification Badges */}
          <nav
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gap: 3,
              padding: '6px 8px',
              borderTop: '2px solid var(--pp-border)',
              background: 'rgba(var(--pp-bg-card), 0.94)',
            }}
          >
            {NAV_TABS.map((t) => {
              const active = activeTab === t.id || (t.id === 'bento' && activeTab === 'moods');
              const unread = getTabUnread(t.id);
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`pixel-btn ${active ? 'pixel-btn-primary' : 'pixel-btn-ghost'}`}
                  style={{
                    position: 'relative',
                    flexDirection: 'column',
                    padding: '4px 2px',
                    gap: 1,
                    fontSize: 10,
                  }}
                >
                  {unread > 0 && <span className="tab-notif-dot">{unread > 9 ? '9+' : unread}</span>}
                  <span style={{ fontSize: 13 }}>{t.icon}</span>
                  <span>{t.label}</span>
                </button>
              );
            })}
          </nav>
        </>
      )}
    </div>
  );
};
