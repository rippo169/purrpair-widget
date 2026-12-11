import React, { useState } from 'react';
import { CAT_STYLES } from '../../theme/seasons';
import { CatStyleId, PartnerSlot } from '../../types';
import { getTodayStr, useWidgetStore } from '../../store/useWidgetStore';
import { PixelCat } from '../pixel/PixelCat';

const CAT_KEYS = Object.keys(CAT_STYLES) as CatStyleId[];

export const OnboardingModal: React.FC = () => {
  const completeOnboarding = useWidgetStore((s) => s.completeOnboarding);
  const existingCreds = useWidgetStore((s) => s.supabaseCreds);

  const [mySlot, setMySlot] = useState<PartnerSlot>('partner_1');
  const [myName, setMyName] = useState('Me');
  const [partnerName, setPartnerName] = useState('My Love');
  const [myCat, setMyCat] = useState<CatStyleId>('calico');
  const [partnerCat, setPartnerCat] = useState<CatStyleId>('sakura');
  const [anniversary, setAnniversary] = useState(getTodayStr());
  const [roomCode, setRoomCode] = useState(existingCreds.roomCode || 'COZY-01');

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    completeOnboarding({
      mySlot,
      myNickname: myName,
      partnerNickname: partnerName,
      myCatStyle: myCat,
      partnerCatStyle: partnerCat,
      anniversaryDate: anniversary,
      roomCode,
    });
  };

  return (
    <div
      className="cozy-scroll"
      style={{
        flex: 1,
        padding: 16,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ textAlign: 'center', marginTop: 4 }}>
        <div className="pixel-font" style={{ fontSize: 14, color: 'var(--pp-accent)' }}>
          🌸 WELCOME TO PURRPAIR
        </div>
        <div style={{ fontSize: 12, color: 'var(--pp-text-muted)', marginTop: 4 }}>
          10-second setup for your cozy desktop couple space
        </div>
      </div>

      <form onSubmit={handleStart} style={{ display: 'flex', flexDirection: 'column', gap: 11 }}>
        {/* Which laptop */}
        <div className="pixel-card" style={{ padding: 10 }}>
          <div className="pixel-font" style={{ fontSize: 10, marginBottom: 6 }}>
            1. WHO USES THIS LAPTOP?
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              className={`pixel-btn ${mySlot === 'partner_1' ? 'pixel-btn-primary' : ''}`}
              onClick={() => setMySlot('partner_1')}
            >
              🐾 Partner 1
            </button>
            <button
              type="button"
              className={`pixel-btn ${mySlot === 'partner_2' ? 'pixel-btn-primary' : ''}`}
              onClick={() => setMySlot('partner_2')}
            >
              🌸 Partner 2
            </button>
          </div>
        </div>

        {/* Nicknames */}
        <div className="pixel-card" style={{ padding: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label className="pixel-font" style={{ fontSize: 9, color: 'var(--pp-text-muted)' }}>
              YOUR NICKNAME
            </label>
            <input
              className="pixel-input"
              style={{ marginTop: 4 }}
              value={myName}
              onChange={(e) => setMyName(e.target.value)}
              placeholder="e.g. Alex"
            />
          </div>
          <div>
            <label className="pixel-font" style={{ fontSize: 9, color: 'var(--pp-text-muted)' }}>
              PARTNER NICKNAME
            </label>
            <input
              className="pixel-input"
              style={{ marginTop: 4 }}
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="e.g. Hana"
            />
          </div>
        </div>

        {/* Cat Styles */}
        <div className="pixel-card" style={{ padding: 10 }}>
          <div className="pixel-font" style={{ fontSize: 10, marginBottom: 6 }}>
            2. PICK YOUR PIXEL CATS
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', marginBottom: 8 }}>
            <div style={{ textAlign: 'center' }}>
              <PixelCat catStyle={myCat} mood="happy" season="spring" size={48} />
              <div style={{ fontSize: 11, fontWeight: 700 }}>{myName || 'You'}</div>
            </div>
            <span style={{ fontSize: 16 }}>💖</span>
            <div style={{ textAlign: 'center' }}>
              <PixelCat catStyle={partnerCat} mood="happy" season="spring" flipX size={48} />
              <div style={{ fontSize: 11, fontWeight: 700 }}>{partnerName || 'Partner'}</div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label className="pixel-font" style={{ fontSize: 8.5, color: 'var(--pp-text-muted)' }}>
                YOUR CAT
              </label>
              <select
                className="pixel-select"
                style={{ marginTop: 3 }}
                value={myCat}
                onChange={(e) => setMyCat(e.target.value as CatStyleId)}
              >
                {CAT_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {CAT_STYLES[k].label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="pixel-font" style={{ fontSize: 8.5, color: 'var(--pp-text-muted)' }}>
                PARTNER CAT
              </label>
              <select
                className="pixel-select"
                style={{ marginTop: 3 }}
                value={partnerCat}
                onChange={(e) => setPartnerCat(e.target.value as CatStyleId)}
              >
                {CAT_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {CAT_STYLES[k].label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Anniversary + Room Code */}
        <div className="pixel-card" style={{ padding: 10, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
          <div>
            <label className="pixel-font" style={{ fontSize: 8.5, color: 'var(--pp-text-muted)' }}>
              ANNIVERSARY DATE
            </label>
            <input
              type="date"
              className="pixel-input"
              style={{ marginTop: 4 }}
              value={anniversary}
              onChange={(e) => setAnniversary(e.target.value)}
            />
          </div>
          <div>
            <label className="pixel-font" style={{ fontSize: 8.5, color: 'var(--pp-text-muted)' }}>
              COUPLE ROOM CODE
            </label>
            <input
              className="pixel-input"
              style={{ marginTop: 4 }}
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              placeholder="COZY-01"
            />
          </div>
        </div>

        <button type="submit" className="pixel-btn pixel-btn-primary" style={{ padding: '10px 12px', fontSize: 11 }}>
          ✨ OPEN OUR HOMESCREEN WIDGET
        </button>
      </form>
    </div>
  );
};
