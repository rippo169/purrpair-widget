import React, { useState } from 'react';
import { getTodayStr, useWidgetStore } from '../../store/useWidgetStore';

export const DailyQuestionView: React.FC = () => {
  const {
    dailyQuestions,
    partners,
    mySlot,
    ensureTodayQuestion,
    submitDailyAnswer,
    setCustomDailyPrompt,
  } = useWidgetStore();

  const today = getTodayStr();
  const entry = dailyQuestions[today] || ensureTodayQuestion();

  const myExisting = mySlot === 'partner_1' ? entry.partner1Answer : entry.partner2Answer;
  const partnerExisting = mySlot === 'partner_1' ? entry.partner2Answer : entry.partner1Answer;
  const otherSlot = mySlot === 'partner_1' ? 'partner_2' : 'partner_1';

  const [answerDraft, setAnswerDraft] = useState(myExisting);
  const [showCustom, setShowCustom] = useState(false);
  const [customPrompt, setCustomPrompt] = useState('');

  const bothAnswered = Boolean(myExisting && partnerExisting);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerDraft.trim()) return;
    submitDailyAnswer(today, answerDraft);
  };

  const handleCustomPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPrompt.trim()) return;
    setCustomDailyPrompt(today, customPrompt);
    setAnswerDraft('');
    setCustomPrompt('');
    setShowCustom(false);
  };

  const pastEntries = Object.values(dailyQuestions)
    .filter((q) => q.date !== today && (q.partner1Answer || q.partner2Answer))
    .sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="cozy-scroll" style={{ flex: 1, padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Today's Bonding Prompt Card */}
      <div className="pixel-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="pixel-badge">💬 TODAY · {entry.category.toUpperCase()}</span>
          <button className="pixel-btn" onClick={() => setShowCustom(!showCustom)}>
            {showCustom ? 'CANCEL' : '✏️ WRITE OWN PROMPT'}
          </button>
        </div>

        {showCustom ? (
          <form onSubmit={handleCustomPrompt} style={{ display: 'flex', gap: 6 }}>
            <input
              className="pixel-input"
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              placeholder="Write your own bonding question for today..."
            />
            <button type="submit" className="pixel-btn pixel-btn-primary">
              SET
            </button>
          </form>
        ) : (
          <div style={{ fontSize: 15, fontWeight: 800, lineHeight: 1.4 }}>{entry.promptText}</div>
        )}

        {/* My Answer Input */}
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <label className="pixel-font" style={{ fontSize: 9, color: 'var(--pp-accent2)' }}>
            YOUR ANSWER ({partners[mySlot].nickname.toUpperCase()})
          </label>
          <textarea
            className="pixel-textarea"
            rows={3}
            value={answerDraft}
            onChange={(e) => setAnswerDraft(e.target.value)}
            placeholder="Write your answer to unlock your partner's reply..."
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: 'var(--pp-text-muted)' }}>
              {bothAnswered
                ? '✨ Both answers unlocked!'
                : myExisting
                ? '🔒 Saved! Unlocks as soon as your partner replies.'
                : 'Double-blind: your partner cannot peek until they reply too.'}
            </span>
            <button type="submit" className="pixel-btn pixel-btn-primary">
              {myExisting ? 'UPDATE ANSWER' : 'LOCK IN ANSWER'}
            </button>
          </div>
        </form>

        {/* Partner Answer Box (Double-Blind) */}
        <div
          style={{
            padding: 10,
            borderRadius: 8,
            background: 'rgba(var(--pp-bg-shell), 0.65)',
            border: '1.5px dashed var(--pp-border)',
          }}
        >
          <div className="pixel-font" style={{ fontSize: 9, color: 'var(--pp-accent)', marginBottom: 4 }}>
            {partners[otherSlot].nickname.toUpperCase()}&apos;S ANSWER
          </div>
          {!partnerExisting ? (
            <div style={{ fontSize: 12, color: 'var(--pp-text-muted)' }}>
              Waiting for {partners[otherSlot].nickname} to answer today&apos;s question...
            </div>
          ) : !myExisting ? (
            <div>
              <div className="double-blind-blur" style={{ fontSize: 12.5 }}>
                {partnerExisting}
              </div>
              <div style={{ fontSize: 11, color: 'var(--pp-accent2)', marginTop: 4, fontWeight: 700 }}>
                🔒 {partners[otherSlot].nickname} already answered! Submit your answer above to reveal.
              </div>
            </div>
          ) : (
            <div style={{ fontSize: 13, lineHeight: 1.45, fontWeight: 600 }}>{partnerExisting}</div>
          )}
        </div>
      </div>

      {/* Past Answer Journal */}
      <div className="pixel-card" style={{ padding: 12, flex: 1 }}>
        <div className="pixel-font" style={{ fontSize: 10, color: 'var(--pp-accent2)', marginBottom: 8 }}>
          📔 COUPLE ANSWER JOURNAL ({pastEntries.length})
        </div>
        {pastEntries.length === 0 ? (
          <div style={{ fontSize: 12, color: 'var(--pp-text-muted)' }}>
            Answered questions from previous days will be saved here as your bonding journal!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {pastEntries.map((q) => (
              <div
                key={q.date}
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: 'rgba(var(--pp-bg-shell), 0.55)',
                  border: '1px solid var(--pp-border)',
                }}
              >
                <div style={{ fontSize: 10.5, color: 'var(--pp-accent)', fontWeight: 700 }}>
                  {q.date} · {q.category}
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 800, margin: '3px 0 6px' }}>{q.promptText}</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
                  <div>
                    <strong style={{ color: 'var(--pp-accent2)' }}>{partners.partner_1.nickname}:</strong>{' '}
                    {q.partner1Answer || '—'}
                  </div>
                  <div>
                    <strong style={{ color: 'var(--pp-accent2)' }}>{partners.partner_2.nickname}:</strong>{' '}
                    {q.partner2Answer || '—'}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
