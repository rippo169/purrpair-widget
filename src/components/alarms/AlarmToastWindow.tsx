import React, { useEffect, useState } from 'react';

interface ToastData {
  alarmId: string;
  title: string;
  subtitle: string;
  fromPartner?: string;
}

export const AlarmToastWindow: React.FC = () => {
  const [data, setData] = useState<ToastData>({
    alarmId: 'preview',
    title: 'PurrPair Reminder',
    subtitle: 'Time to check in!',
  });

  useEffect(() => {
    if (!window.purrpairAPI) return;
    return window.purrpairAPI.onAlarmToastData((payload) => {
      setData(payload);
    });
  }, []);

  const send = (action: 'dismiss' | 'snooze-5' | 'snooze-10') => {
    window.purrpairAPI?.sendAlarmAction(action, data.alarmId);
  };

  return (
    <div
      className="widget-shell"
      style={
        {
          '--pp-bg-shell': '22, 16, 30',
          '--pp-bg-card-alt': '50, 38, 66',
          '--pp-border': '#684e82',
          '--pp-border-bright': '#ff9ec4',
          '--pp-accent': '#ff8fb8',
          '--pp-accent-fg': '#1a0e18',
          '--pp-text': '#ffffff',
          '--pp-text-muted': '#d4bfd4',
          background: 'rgba(22, 16, 30, 0.96)',
          borderColor: '#ff9ec4',
          padding: 14,
          justifyContent: 'space-between',
        } as React.CSSProperties
      }
    >
      <div className="drag-region" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span className="pixel-font" style={{ fontSize: 10, color: '#ff8fb8' }}>
          🔔 PURRPAIR ALARM
        </span>
        {data.fromPartner && (
          <span className="pixel-badge" style={{ borderColor: '#ff9ec4', color: '#ffd0e1' }}>
            FROM {data.fromPartner.toUpperCase()}
          </span>
        )}
      </div>

      <div style={{ margin: '6px 0' }}>
        <div style={{ fontSize: 16, fontWeight: 800, color: '#fff2f7' }}>{data.title}</div>
        <div style={{ fontSize: 12, color: '#c5adc2', marginTop: 2 }}>{data.subtitle}</div>
      </div>

      <div className="no-drag" style={{ display: 'flex', gap: 7 }}>
        <button className="pixel-btn" style={{ flex: 1 }} onClick={() => send('snooze-5')}>
          💤 5m
        </button>
        <button className="pixel-btn" style={{ flex: 1 }} onClick={() => send('snooze-10')}>
          💤 10m
        </button>
        <button className="pixel-btn pixel-btn-primary" style={{ flex: 1.4 }} onClick={() => send('dismiss')}>
          ✓ DISMISS
        </button>
      </div>
    </div>
  );
};
