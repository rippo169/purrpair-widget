import React, { useState } from 'react';
import { DatePlanItem, DateStage } from '../../types';
import { getTodayStr, useWidgetStore } from '../../store/useWidgetStore';

const VIBE_TAGS: DatePlanItem['vibeTag'][] = ['Cozy', 'Foodie', 'Adventure', 'Movie', 'Trip', 'Other'];

export const DatePlannerView: React.FC = () => {
  const { datePlans, addDatePlan, updateDatePlan, deleteDatePlan } = useWidgetStore();

  const [stageTab, setStageTab] = useState<DateStage>('planned');
  const [title, setTitle] = useState('');
  const [vibeTag, setVibeTag] = useState<DatePlanItem['vibeTag']>('Cozy');
  const [scheduledDate, setScheduledDate] = useState(getTodayStr());
  const [scheduledTime, setScheduledTime] = useState('19:30');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [pickedIdea, setPickedIdea] = useState<DatePlanItem | null>(null);

  const ideas = datePlans.filter((d) => d.stage === 'idea');
  const planned = datePlans.filter((d) => d.stage === 'planned');
  const memories = datePlans.filter((d) => d.stage === 'memory');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addDatePlan({
      title: title.trim(),
      vibeTag,
      stage: stageTab,
      scheduledDate: stageTab === 'planned' ? scheduledDate : undefined,
      scheduledTime: stageTab === 'planned' ? scheduledTime : undefined,
      location: location.trim() || undefined,
      notes: notes.trim() || undefined,
    });
    setTitle('');
    setLocation('');
    setNotes('');
  };

  const handleSpinRandom = () => {
    if (ideas.length === 0) return;
    const chosen = ideas[Math.floor(Math.random() * ideas.length)];
    setPickedIdea(chosen);
  };

  const visibleList = stageTab === 'idea' ? ideas : stageTab === 'planned' ? planned : memories;

  return (
    <div className="cozy-scroll" style={{ flex: 1, padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 11 }}>
      {/* Stage Switcher + Random Date Picker */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 6 }}>
        <div style={{ display: 'flex', gap: 6 }}>
          <button
            className={`pixel-btn ${stageTab === 'idea' ? 'pixel-btn-primary' : ''}`}
            onClick={() => setStageTab('idea')}
          >
            💡 IDEAS ({ideas.length})
          </button>
          <button
            className={`pixel-btn ${stageTab === 'planned' ? 'pixel-btn-primary' : ''}`}
            onClick={() => setStageTab('planned')}
          >
            🗓️ PLANNED ({planned.length})
          </button>
          <button
            className={`pixel-btn ${stageTab === 'memory' ? 'pixel-btn-primary' : ''}`}
            onClick={() => setStageTab('memory')}
          >
            📸 MEMORIES ({memories.length})
          </button>
        </div>

        <button
          className="pixel-btn"
          onClick={handleSpinRandom}
          disabled={ideas.length === 0}
          title="Pick a random date idea from your bucket list"
        >
          🎲 RANDOM PICK
        </button>
      </div>

      {/* Random Spinner Result */}
      {pickedIdea && (
        <div
          className="pixel-card"
          style={{
            padding: 10,
            borderColor: 'var(--pp-border-bright)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: 8,
          }}
        >
          <div>
            <div className="pixel-font" style={{ fontSize: 9, color: 'var(--pp-accent)' }}>
              🎲 TONIGHT&apos;S PICK!
            </div>
            <div style={{ fontSize: 13.5, fontWeight: 800 }}>
              {pickedIdea.title} <span className="pixel-badge">{pickedIdea.vibeTag}</span>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button
              className="pixel-btn pixel-btn-primary"
              onClick={() => {
                updateDatePlan(pickedIdea.id, { stage: 'planned', scheduledDate: getTodayStr() });
                setPickedIdea(null);
                setStageTab('planned');
              }}
            >
              PLAN IT!
            </button>
            <button className="pixel-btn" onClick={() => setPickedIdea(null)}>
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Add Date Form */}
      <form onSubmit={handleAdd} className="pixel-card" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 7 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 110px', gap: 7 }}>
          <input
            className="pixel-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              stageTab === 'idea'
                ? 'Add a date bucket-list idea...'
                : stageTab === 'planned'
                ? 'Schedule an upcoming date...'
                : 'Log a completed date memory...'
            }
          />
          <select
            className="pixel-select"
            value={vibeTag}
            onChange={(e) => setVibeTag(e.target.value as DatePlanItem['vibeTag'])}
          >
            {VIBE_TAGS.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {stageTab === 'planned' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 100px 1fr', gap: 7 }}>
            <input
              type="date"
              className="pixel-input"
              value={scheduledDate}
              onChange={(e) => setScheduledDate(e.target.value)}
            />
            <input
              type="time"
              className="pixel-input"
              value={scheduledTime}
              onChange={(e) => setScheduledTime(e.target.value)}
            />
            <input
              className="pixel-input"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Location / link..."
            />
          </div>
        )}

        <div style={{ display: 'flex', gap: 7 }}>
          <input
            className="pixel-input"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes, outfit vibe, or snacks to bring..."
          />
          <button type="submit" className="pixel-btn pixel-btn-primary" style={{ whiteSpace: 'nowrap' }}>
            + ADD
          </button>
        </div>
      </form>

      {/* Date Items List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {visibleList.length === 0 ? (
          <div className="pixel-card" style={{ padding: 14, textAlign: 'center', fontSize: 12, color: 'var(--pp-text-muted)' }}>
            No items in this stage yet — add one above!
          </div>
        ) : (
          visibleList.map((d) => (
            <div key={d.id} className="pixel-card" style={{ padding: 10, display: 'flex', flexDirection: 'column', gap: 5 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span style={{ fontSize: 13.5, fontWeight: 800 }}>{d.title}</span>
                  <span className="pixel-badge">{d.vibeTag}</span>
                </div>
                <div style={{ display: 'flex', gap: 5 }}>
                  {d.stage === 'idea' && (
                    <button
                      className="pixel-btn pixel-btn-primary"
                      onClick={() => updateDatePlan(d.id, { stage: 'planned', scheduledDate: getTodayStr() })}
                    >
                      SCHEDULE →
                    </button>
                  )}
                  {d.stage === 'planned' && (
                    <button
                      className="pixel-btn pixel-btn-primary"
                      onClick={() => updateDatePlan(d.id, { stage: 'memory', rating: 5 })}
                    >
                      ✓ DONE
                    </button>
                  )}
                  <button className="pixel-btn pixel-btn-ghost" onClick={() => deleteDatePlan(d.id)}>
                    ✕
                  </button>
                </div>
              </div>

              {(d.scheduledDate || d.location) && (
                <div style={{ fontSize: 11.5, color: 'var(--pp-accent2)', fontWeight: 700 }}>
                  {d.scheduledDate ? `🗓️ ${d.scheduledDate}` : ''}
                  {d.scheduledTime ? ` at ${d.scheduledTime}` : ''}
                  {d.location ? ` · 📍 ${d.location}` : ''}
                </div>
              )}

              {d.notes && <div style={{ fontSize: 12, color: 'var(--pp-text-muted)' }}>{d.notes}</div>}

              {d.stage === 'memory' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 2 }}>
                  <span style={{ fontSize: 11, color: 'var(--pp-text-muted)' }}>Memory rating:</span>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => updateDatePlan(d.id, { rating: star })}
                      style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        fontSize: 14,
                        opacity: (d.rating || 5) >= star ? 1 : 0.3,
                        padding: 0,
                      }}
                    >
                      ⭐
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
