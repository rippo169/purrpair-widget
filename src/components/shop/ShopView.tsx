import React, { useState } from 'react';
import { CAT_HAT_CATALOG, ROOM_DECOR_CATALOG } from '../../data/shopCatalog';
import { ROOMS } from '../../theme/seasons';
import { RoomId } from '../../types';
import { useWidgetStore } from '../../store/useWidgetStore';
import { PixelCat } from '../pixel/PixelCat';

export const ShopView: React.FC = () => {
  const {
    mySlot,
    partners,
    personalSeason,
    sharedSeason,
    syncSeasonEnabled,
    pawCoins,
    ownedHats,
    unlockedDecor,
    placedDecor,
    buyHat,
    equipHat,
    buyDecor,
    togglePlacedDecor,
    setSpeechBubble,
    setActiveTab,
  } = useWidgetStore();

  const [tab, setTab] = useState<'decor' | 'hats'>('decor');
  const [roomFilter, setRoomFilter] = useState<'all' | RoomId>('all');
  const [bubbleText, setBubbleText] = useState(partners[mySlot].speechBubble || '');
  const [flashMsg, setFlashMsg] = useState<string | null>(null);

  const me = partners[mySlot];
  const activeSeason = syncSeasonEnabled ? sharedSeason : personalSeason;

  const showFlash = (msg: string) => {
    setFlashMsg(msg);
    setTimeout(() => setFlashMsg(null), 2000);
  };

  return (
    <div className="cozy-scroll" style={{ flex: 1, padding: '10px 14px 14px', display: 'flex', flexDirection: 'column', gap: 11 }}>
      {/* Header + Personal Coin Balance */}
      <div className="pixel-card" style={{ padding: 11, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <div>
          <div className="pixel-font" style={{ fontSize: 12, color: 'var(--pp-accent)' }}>
            🛍️ COZY ROOM SHOP &amp; WARDROBE
          </div>
          <div style={{ fontSize: 11.5, color: 'var(--pp-text-muted)', marginTop: 2 }}>
            Earn Paw Coins: Task (+5) · Mood (+5) · Note (+5) · Focus (+15) · Daily Q (+20)
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="pixel-badge" style={{ fontSize: 12, padding: '4px 9px' }}>
            🪙 {pawCoins}
          </span>
          <button className="pixel-btn" onClick={() => setActiveTab('bento')}>
            ← HOME
          </button>
        </div>
      </div>

      {flashMsg && (
        <div className="pixel-badge" style={{ alignSelf: 'flex-start' }}>
          {flashMsg}
        </div>
      )}

      {/* Sub-tabs */}
      <div style={{ display: 'flex', gap: 7 }}>
        <button
          className={`pixel-btn ${tab === 'decor' ? 'pixel-btn-primary' : ''}`}
          onClick={() => setTab('decor')}
        >
          🏠 SHARED ROOM DECOR
        </button>
        <button
          className={`pixel-btn ${tab === 'hats' ? 'pixel-btn-primary' : ''}`}
          onClick={() => setTab('hats')}
        >
          🎩 MY CAT HATS &amp; SPEECH
        </button>
      </div>

      {tab === 'decor' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            <button
              className={`pixel-btn ${roomFilter === 'all' ? 'pixel-btn-primary' : ''}`}
              onClick={() => setRoomFilter('all')}
            >
              All Rooms
            </button>
            {(['living', 'kitchen', 'bathroom', 'study'] as RoomId[]).map((rid) => (
              <button
                key={rid}
                className={`pixel-btn ${roomFilter === rid ? 'pixel-btn-primary' : ''}`}
                onClick={() => setRoomFilter(rid)}
              >
                {ROOMS[rid].emoji} {ROOMS[rid].label}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 8 }}>
            {ROOM_DECOR_CATALOG.filter((item) => roomFilter === 'all' || item.room === roomFilter).map((item) => {
              const isUnlocked = unlockedDecor.includes(item.id);
              const isPlaced = placedDecor.includes(item.id);
              const canAfford = pawCoins >= item.price;

              return (
                <div
                  key={item.id}
                  className="pixel-card"
                  style={{
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 7,
                    borderColor: isPlaced ? 'var(--pp-border-bright)' : undefined,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 13.5, fontWeight: 700 }}>
                        {item.emoji} {item.name}
                      </span>
                      <span className="pixel-badge">{isUnlocked ? 'OWNED' : `🪙 ${item.price}`}</span>
                    </div>
                    <div style={{ fontSize: 10.5, color: 'var(--pp-accent2)', marginTop: 2, fontWeight: 700 }}>
                      {ROOMS[item.room].emoji} {ROOMS[item.room].label}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--pp-text-muted)', marginTop: 3 }}>
                      {item.description}
                    </div>
                  </div>

                  {isUnlocked ? (
                    <button
                      className={`pixel-btn ${isPlaced ? 'pixel-btn-primary' : ''}`}
                      onClick={() => togglePlacedDecor(item.id)}
                    >
                      {isPlaced ? '✓ PLACED IN ROOM' : '+ PLACE IN ROOM'}
                    </button>
                  ) : (
                    <button
                      className={`pixel-btn ${canAfford ? 'pixel-btn-primary' : ''}`}
                      disabled={!canAfford}
                      style={{ opacity: canAfford ? 1 : 0.55 }}
                      onClick={() => {
                        const ok = buyDecor(item.id, item.price);
                        showFlash(ok ? `Unlocked ${item.name} for your shared room!` : 'Not enough Paw Coins yet!');
                      }}
                    >
                      {canAfford ? `BUY FOR 🪙 ${item.price}` : `NEED 🪙 ${item.price - pawCoins} MORE`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* Live Cat Preview + Custom Speech Bubble */}
          <div className="pixel-card" style={{ padding: 11, display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <PixelCat
              catStyle={me.catStyle}
              hat={me.catHat}
              mood={me.mood}
              season={activeSeason}
              size={64}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSpeechBubble(bubbleText);
                showFlash(bubbleText.trim() ? 'Speech bubble updated!' : 'Speech bubble cleared!');
              }}
              style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 6 }}
            >
              <label className="pixel-font" style={{ fontSize: 10, color: 'var(--pp-accent2)' }}>
                💬 CUSTOM SPEECH BUBBLE OVER YOUR CAT
              </label>
              <div style={{ display: 'flex', gap: 6 }}>
                <input
                  className="pixel-input"
                  value={bubbleText}
                  onChange={(e) => setBubbleText(e.target.value)}
                  placeholder="e.g. brb getting boba! (blank = auto)"
                  maxLength={26}
                />
                <button type="submit" className="pixel-btn pixel-btn-primary">
                  SAVE
                </button>
              </div>
            </form>
          </div>

          {/* Hat Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(175px, 1fr))', gap: 8 }}>
            {CAT_HAT_CATALOG.map((hat) => {
              const owned = hat.price === 0 || ownedHats.includes(hat.id);
              const equipped = (me.catHat || 'none') === hat.id;
              const canAfford = pawCoins >= hat.price;

              return (
                <div
                  key={hat.id}
                  className="pixel-card"
                  style={{
                    padding: 10,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 6,
                    borderColor: equipped ? 'var(--pp-border-bright)' : undefined,
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: 13, fontWeight: 700 }}>
                        {hat.emoji} {hat.name}
                      </span>
                      <span className="pixel-badge">{owned ? 'OWNED' : `🪙 ${hat.price}`}</span>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--pp-text-muted)', marginTop: 3 }}>
                      {hat.description}
                    </div>
                  </div>

                  {owned ? (
                    <button
                      className={`pixel-btn ${equipped ? 'pixel-btn-primary' : ''}`}
                      onClick={() => equipHat(hat.id)}
                    >
                      {equipped ? '✓ WEARING' : 'WEAR'}
                    </button>
                  ) : (
                    <button
                      className={`pixel-btn ${canAfford ? 'pixel-btn-primary' : ''}`}
                      disabled={!canAfford}
                      style={{ opacity: canAfford ? 1 : 0.55 }}
                      onClick={() => {
                        const ok = buyHat(hat.id, hat.price);
                        showFlash(ok ? `Equipped ${hat.name}!` : 'Not enough Paw Coins yet!');
                      }}
                    >
                      {canAfford ? `BUY 🪙 ${hat.price}` : `NEED 🪙 ${hat.price - pawCoins}`}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
