import React, { useState } from 'react';
import { ScheduleTask, TaskCategory, TaskOwner, TaskPriority, TaskStatus } from '../../types';
import { getTodayStr, useWidgetStore } from '../../store/useWidgetStore';

const CATEGORIES: { id: TaskCategory; color: string }[] = [
  { id: 'Study', color: '#7dd3fc' },
  { id: 'Work', color: '#c4b5fd' },
  { id: 'Personal', color: '#6ee7b7' },
  { id: 'Couple', color: '#ff9ec4' },
  { id: 'Health', color: '#fde047' },
];

const STATUS_BADGE: Record<TaskStatus, { label: string; icon: string; color: string }> = {
  todo: { label: 'To-Do', icon: '☐', color: '#94a3b8' },
  doing: { label: 'Doing', icon: '◐', color: '#fbbf24' },
  done: { label: 'Done', icon: '☑', color: '#4ade80' },
};

const PRIORITY_COLOR: Record<TaskPriority, string> = {
  low: '#94a3b8',
  medium: '#fbbf24',
  high: '#fb7185',
};

export const ScheduleView: React.FC = () => {
  const {
    tasks,
    partners,
    mySlot,
    addTask,
    cycleTaskStatus,
    deleteTask,
    toggleSubCheck,
    addSubCheck,
    rolloverUnfinishedTasks,
  } = useWidgetStore();

  const otherSlot = mySlot === 'partner_1' ? 'partner_2' : 'partner_1';
  const [scope, setScope] = useState<'mine' | 'partner' | 'shared'>('mine');
  const [viewMode, setViewMode] = useState<'timeline' | 'grouped' | 'upcoming'>('timeline');
  const [selectedDate, setSelectedDate] = useState(getTodayStr());
  const [expandedTaskId, setExpandedTaskId] = useState<string | null>(null);
  const [newSubText, setNewSubText] = useState('');
  const [rolloverMsg, setRolloverMsg] = useState<string | null>(null);

  // Add Task Form
  const [title, setTitle] = useState('');
  const [taskDateInput, setTaskDateInput] = useState(getTodayStr());
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [categoryTag, setCategoryTag] = useState<TaskCategory>('Personal');
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [isPrivate, setIsPrivate] = useState(false);
  const [recurrence, setRecurrence] = useState<'none' | 'daily'>('none');
  const [notes, setNotes] = useState('');

  // Check if partner is currently busy in a scheduled time block right now
  const now = new Date();
  const todayStr = getTodayStr();
  const nowHHMM = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const partnerBusyNow = tasks.find((t) => {
    if (t.ownerSlot !== otherSlot || t.isPrivate || t.status === 'done') return false;
    if (t.taskDate !== todayStr && t.recurrence !== 'daily') return false;
    if (!t.startTime) return false;
    const end = t.endTime || '23:59';
    return nowHHMM >= t.startTime && nowHHMM <= end;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const ownerSlot: TaskOwner = scope === 'shared' ? 'shared' : mySlot;
    addTask({
      title: title.trim(),
      ownerSlot,
      isPrivate: scope === 'shared' ? false : isPrivate,
      taskDate: taskDateInput || selectedDate,
      startTime: startTime || undefined,
      endTime: endTime || undefined,
      categoryTag,
      priority,
      notes: notes.trim() || undefined,
      recurrence,
    });
    setTitle('');
    setNotes('');
  };

  const handleRollover = () => {
    const moved = rolloverUnfinishedTasks();
    setRolloverMsg(moved > 0 ? `Moved ${moved} unfinished task(s) to today!` : 'No overdue tasks to roll over.');
    setTimeout(() => setRolloverMsg(null), 2400);
  };

  const filteredTasks = tasks
    .filter((t) => {
      const matchesDate =
        viewMode === 'upcoming'
          ? t.taskDate >= todayStr || t.recurrence === 'daily'
          : t.taskDate === selectedDate || t.recurrence === 'daily';
      if (!matchesDate) return false;
      if (scope === 'mine') return t.ownerSlot === mySlot || t.ownerSlot === 'shared';
      if (scope === 'partner') return t.ownerSlot === otherSlot && !t.isPrivate;
      return t.ownerSlot === 'shared';
    })
    .sort((a, b) => {
      if (viewMode === 'upcoming' && a.taskDate !== b.taskDate) {
        return a.taskDate.localeCompare(b.taskDate);
      }
      return (a.startTime || '99:99').localeCompare(b.startTime || '99:99');
    });

  const renderTaskCard = (t: ScheduleTask) => {
    const cat = CATEGORIES.find((c) => c.id === t.categoryTag) || CATEGORIES[0];
    const st = STATUS_BADGE[t.status];
    const isExpanded = expandedTaskId === t.id;
    const readOnly = scope === 'partner';

    return (
      <div
        key={t.id}
        className="pixel-card"
        style={{
          padding: '8px 10px',
          opacity: t.status === 'done' ? 0.68 : 1,
          borderLeft: `4px solid ${cat.color}`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
            <button
              type="button"
              disabled={readOnly}
              onClick={() => cycleTaskStatus(t.id)}
              title="Click to cycle To-Do → Doing → Done"
              style={{
                background: 'none',
                border: 'none',
                cursor: readOnly ? 'default' : 'pointer',
                fontSize: 16,
                color: st.color,
                padding: 0,
              }}
            >
              {st.icon}
            </button>
            <div
              onClick={() => setExpandedTaskId(isExpanded ? null : t.id)}
              style={{ cursor: 'pointer', flex: 1, minWidth: 0 }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  textDecoration: t.status === 'done' ? 'line-through' : 'none',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  flexWrap: 'wrap',
                }}
              >
                <span>{t.title}</span>
                {t.isPrivate && <span title="Private (only on your laptop)">🔒</span>}
                {t.recurrence === 'daily' && <span title="Daily recurring habit">🔁</span>}
                {t.ownerSlot === 'shared' && <span className="pixel-badge">💕 SHARED</span>}
              </div>
              <div style={{ display: 'flex', gap: 8, fontSize: 10.5, color: 'var(--pp-text-muted)', marginTop: 2, flexWrap: 'wrap' }}>
                {viewMode === 'upcoming' && <span>📅 {t.taskDate}</span>}
                {t.startTime && (
                  <span>
                    ⏰ {t.startTime}
                    {t.endTime ? `–${t.endTime}` : ''}
                  </span>
                )}
                <span style={{ color: cat.color, fontWeight: 700 }}>{t.categoryTag}</span>
                <span style={{ color: PRIORITY_COLOR[t.priority], fontWeight: 700 }}>
                  ● {t.priority.toUpperCase()}
                </span>
                {t.subChecklist.length > 0 && (
                  <span>
                    ✓ {t.subChecklist.filter((sc) => sc.done).length}/{t.subChecklist.length}
                  </span>
                )}
              </div>
            </div>
          </div>

          {!readOnly && (
            <button
              className="pixel-btn pixel-btn-ghost"
              onClick={() => deleteTask(t.id)}
              title="Delete task"
            >
              ✕
            </button>
          )}
        </div>

        {/* Expandable Notion-like sub-notes & sub-checklist */}
        {isExpanded && (
          <div
            style={{
              marginTop: 8,
              paddingTop: 8,
              borderTop: '1px dashed var(--pp-border)',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            {t.notes && <div style={{ fontSize: 12, color: 'var(--pp-text-muted)' }}>{t.notes}</div>}

            {t.subChecklist.map((sc) => (
              <label
                key={sc.id}
                style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, cursor: 'pointer' }}
              >
                <input
                  type="checkbox"
                  checked={sc.done}
                  disabled={readOnly}
                  onChange={() => toggleSubCheck(t.id, sc.id)}
                />
                <span style={{ textDecoration: sc.done ? 'line-through' : 'none' }}>{sc.text}</span>
              </label>
            ))}

            {!readOnly && (
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  className="pixel-input"
                  style={{ fontSize: 11.5, padding: '4px 7px' }}
                  value={newSubText}
                  onChange={(e) => setNewSubText(e.target.value)}
                  placeholder="Add sub-checklist item..."
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSubCheck(t.id, newSubText);
                      setNewSubText('');
                    }
                  }}
                />
                <button
                  type="button"
                  className="pixel-btn"
                  onClick={() => {
                    addSubCheck(t.id, newSubText);
                    setNewSubText('');
                  }}
                >
                  + SUB
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="cozy-scroll" style={{ flex: 1, padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Scope & Controls Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
        <div style={{ display: 'flex', gap: 5 }}>
          <button
            className={`pixel-btn ${scope === 'mine' ? 'pixel-btn-primary' : ''}`}
            onClick={() => setScope('mine')}
          >
            📋 MY DAY
          </button>
          <button
            className={`pixel-btn ${scope === 'partner' ? 'pixel-btn-primary' : ''}`}
            onClick={() => setScope('partner')}
          >
            👀 {partners[otherSlot].nickname.toUpperCase()}
          </button>
          <button
            className={`pixel-btn ${scope === 'shared' ? 'pixel-btn-primary' : ''}`}
            onClick={() => setScope('shared')}
          >
            💕 SHARED
          </button>
        </div>

        <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
          <input
            type="date"
            className="pixel-input"
            style={{ width: 132, padding: '4px 6px', fontSize: 11.5 }}
            value={selectedDate}
            onChange={(e) => {
              setSelectedDate(e.target.value);
              setTaskDateInput(e.target.value);
            }}
          />
          <button
            className={`pixel-btn ${viewMode === 'upcoming' ? 'pixel-btn-primary' : ''}`}
            onClick={() => setViewMode(viewMode === 'upcoming' ? 'timeline' : 'upcoming')}
            title="Show all upcoming scheduled dates & personal to-dos"
          >
            📆 ALL UPCOMING
          </button>
          <button
            className="pixel-btn"
            onClick={() => setViewMode(viewMode === 'grouped' ? 'timeline' : 'grouped')}
            title="Switch between Timeline and Status Grouped view"
          >
            {viewMode === 'grouped' ? '⏱️ TIME' : '▤ GROUP'}
          </button>
          <button className="pixel-btn" onClick={handleRollover} title="Move unfinished past tasks to today">
            ↻ ROLLOVER
          </button>
        </div>
      </div>

      {/* Live Partner Busy / Free Awareness Banner */}
      {scope === 'partner' && (
        <div
          className="pixel-card"
          style={{
            padding: '8px 11px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderColor: partnerBusyNow ? '#fb7185' : '#4ade80',
          }}
        >
          <div style={{ fontSize: 12.5, fontWeight: 700 }}>
            {partnerBusyNow ? (
              <>
                🔴 {partners[otherSlot].nickname} is busy right now: <strong>{partnerBusyNow.title}</strong> (
                {partnerBusyNow.startTime}
                {partnerBusyNow.endTime ? `–${partnerBusyNow.endTime}` : ''})
              </>
            ) : (
              <>🟢 {partners[otherSlot].nickname} has no busy block scheduled right now</>
            )}
          </div>
        </div>
      )}

      {rolloverMsg && (
        <div className="pixel-badge" style={{ alignSelf: 'flex-start' }}>
          {rolloverMsg}
        </div>
      )}

      {/* Notion Quick Add Composer (hidden when peeking partner's day) */}
      {scope !== 'partner' && (
        <form onSubmit={handleAdd} className="pixel-card" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 7 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 125px 86px 86px', gap: 6 }}>
            <input
              className="pixel-input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={
                scope === 'shared'
                  ? 'Add a shared couple task...'
                  : 'Add personal to-do or busy schedule (e.g. Class, Gym, Meeting)...'
              }
            />
            <input
              type="date"
              className="pixel-input"
              value={taskDateInput}
              onChange={(e) => setTaskDateInput(e.target.value)}
              title="Task date"
            />
            <input
              type="time"
              className="pixel-input"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              title="Start time (optional)"
            />
            <input
              type="time"
              className="pixel-input"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              title="End time (optional)"
            />
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
            <select
              className="pixel-select"
              style={{ width: 105 }}
              value={categoryTag}
              onChange={(e) => setCategoryTag(e.target.value as TaskCategory)}
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id}
                </option>
              ))}
            </select>
            <select
              className="pixel-select"
              style={{ width: 95 }}
              value={priority}
              onChange={(e) => setPriority(e.target.value as TaskPriority)}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
            <select
              className="pixel-select"
              style={{ width: 112 }}
              value={recurrence}
              onChange={(e) => setRecurrence(e.target.value as 'none' | 'daily')}
            >
              <option value="none">📌 Personal To-Do / Event</option>
              <option value="daily">🔁 Daily Routine</option>
            </select>
            {scope === 'mine' && (
              <label style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11.5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isPrivate}
                  onChange={(e) => setIsPrivate(e.target.checked)}
                />
                🔒 Private
              </label>
            )}
            <button type="submit" className="pixel-btn pixel-btn-primary" style={{ marginLeft: 'auto' }}>
              + ADD TASK
            </button>
          </div>
        </form>
      )}

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <div className="pixel-card" style={{ padding: 16, textAlign: 'center', fontSize: 12, color: 'var(--pp-text-muted)' }}>
          {scope === 'partner'
            ? `${partners[otherSlot].nickname} has no public tasks scheduled for ${selectedDate}.`
            : `No tasks for ${selectedDate} yet — add one above!`}
        </div>
      ) : viewMode === 'timeline' || viewMode === 'upcoming' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
          {filteredTasks.map(renderTaskCard)}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {(['doing', 'todo', 'done'] as TaskStatus[]).map((st) => {
            const group = filteredTasks.filter((t) => t.status === st);
            if (group.length === 0) return null;
            return (
              <div key={st} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div className="pixel-font" style={{ fontSize: 9.5, color: STATUS_BADGE[st].color }}>
                  {STATUS_BADGE[st].icon} {STATUS_BADGE[st].label.toUpperCase()} ({group.length})
                </div>
                {group.map(renderTaskCard)}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
