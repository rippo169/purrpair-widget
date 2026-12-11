import React, { useEffect, useRef, useState } from 'react';
import { AUTO_SPEECH_LINES } from '../../data/shopCatalog';
import { SEASONS } from '../../theme/seasons';
import { MoodId, NudgeEvent, PartnerProfile, PartnerSlot, RoomDecorId, SeasonId, SkyMode } from '../../types';
import { CatPose, PixelCat } from './PixelCat';
import { SeasonParticles } from './SeasonParticles';

interface Props {
  partner1: PartnerProfile;
  partner2: PartnerProfile;
  mySlot: PartnerSlot;
  season: SeasonId;
  skyMode: SkyMode;
  darkMode: boolean;
  isFocusing: boolean;
  pawCoins: number;
  placedDecor: RoomDecorId[];
  recentNudges: NudgeEvent[];
  onPetPartner: () => void;
  onOpenShop: () => void;
  onSetSpeechBubble: (text: string) => void;
}

const NUDGE_ICONS: Record<string, string> = {
  heart: '💖',
  hug: '🫂',
  pet: '🐾',
  coffee: '☕',
  treat: '🐟💖',
};

interface CatSpot {
  xPct: number;
  bottomPx: number;
  flipX: boolean;
  pose: CatPose;
  propBadge?: string;
}

function resolveEffectiveSky(skyMode: SkyMode): 'sunrise' | 'day' | 'sunset' | 'night' {
  if (skyMode !== 'auto') return skyMode;
  const h = new Date().getHours();
  if (h >= 5 && h < 8) return 'sunrise';
  if (h >= 8 && h < 17) return 'day';
  if (h >= 17 && h < 19.5) return 'sunset';
  return 'night';
}

const SKY_GRADIENTS: Record<'sunrise' | 'day' | 'sunset' | 'night', [string, string]> = {
  sunrise: ['#4c3575', '#f59e8b'],
  day: ['#38bdf8', '#bae6fd'],
  sunset: ['#3b1d52', '#fb923c'],
  night: ['#0f172a', '#24204a'],
};

function getMoodBehavior(
  mood: MoodId,
  isFocusing: boolean,
  slotIdx: 0 | 1,
  roamX: number,
  facingLeft: boolean
): CatSpot {
  if (isFocusing || mood === 'focused') {
    return { xPct: slotIdx === 0 ? 68 : 84, bottomPx: 34, flipX: false, pose: 'study', propBadge: '📖' };
  }
  if (mood === 'sleepy' || mood === 'tired') {
    return { xPct: slotIdx === 0 ? 14 : 30, bottomPx: 40, flipX: slotIdx === 1, pose: 'sleep', propBadge: '💤' };
  }
  if (mood === 'sulking') {
    return { xPct: slotIdx === 0 ? 9 : 88, bottomPx: 18, flipX: slotIdx === 1, pose: 'sulk', propBadge: '🌧️' };
  }
  if (mood === 'mad' || mood === 'stressed') {
    return { xPct: roamX, bottomPx: 18, flipX: facingLeft, pose: 'stomp', propBadge: '💢' };
  }
  if (mood === 'missing') {
    return { xPct: slotIdx === 0 ? 36 : 64, bottomPx: 26, flipX: slotIdx === 1, pose: 'sit', propBadge: '💗' };
  }
  if (mood === 'cozy') {
    return { xPct: slotIdx === 0 ? 36 : 64, bottomPx: 18, flipX: slotIdx === 1, pose: 'sit', propBadge: '🍵' };
  }
  return { xPct: roamX, bottomPx: 18, flipX: facingLeft, pose: 'walk', propBadge: '✨' };
}

export const CoupleCatScene: React.FC<Props> = ({
  partner1,
  partner2,
  mySlot,
  season,
  skyMode,
  darkMode,
  isFocusing,
  pawCoins,
  placedDecor,
  recentNudges,
  onPetPartner,
  onOpenShop,
  onSetSpeechBubble,
}) => {
  const theme = darkMode ? SEASONS[season].dark : SEASONS[season].light;
  const roomRef = useRef<HTMLDivElement | null>(null);

  const [walkFrame, setWalkFrame] = useState<0 | 1>(0);
  const [cat1Roam, setCat1Roam] = useState({ x: 36, flip: false });
  const [cat2Roam, setCat2Roam] = useState({ x: 64, flip: true });
  const [isCuddling, setIsCuddling] = useState(false);

  // Yarn ball play state
  const [yarnActive, setYarnActive] = useState(false);
  const [yarnX, setYarnX] = useState(50);

  // Auto speech bubble state
  const [autoBubble, setAutoBubble] = useState<{ slot: PartnerSlot; text: string } | null>(null);
  const [editingMyBubble, setEditingMyBubble] = useState(false);
  const [bubbleDraft, setBubbleDraft] = useState('');

  // Drag & Drop cat state
  const [draggingSlot, setDraggingSlot] = useState<PartnerSlot | null>(null);
  const [droppedPos, setDroppedPos] = useState<
    Partial<Record<PartnerSlot, { xPct: number; bottomPx: number; expiresAt: number }>>
  >({});
  const dragMovedRef = useRef(false);

  // Live animation loop
  useEffect(() => {
    const frameTimer = setInterval(() => {
      setWalkFrame((f) => (f === 0 ? 1 : 0));
    }, 420);

    const roamTimer = setInterval(() => {
      setCat1Roam((prev) => {
        const nextX = Math.max(18, Math.min(72, prev.x + (Math.random() - 0.5) * 28));
        return { x: Math.round(nextX), flip: nextX < prev.x };
      });
      setCat2Roam((prev) => {
        const nextX = Math.max(24, Math.min(80, prev.x + (Math.random() - 0.5) * 28));
        return { x: Math.round(nextX), flip: nextX < prev.x };
      });
    }, 2600);

    // Periodic cuddling & cozy auto speech bubbles
    const cozyTimer = setInterval(() => {
      const bothOnline = Boolean(partner1.isOnline && partner2.isOnline);
      const calm1 = ['cozy', 'happy', 'missing'].includes(partner1.mood);
      const calm2 = ['cozy', 'happy', 'missing'].includes(partner2.mood);
      if (bothOnline && calm1 && calm2 && !isFocusing && Math.random() < 0.45) {
        setIsCuddling(true);
        setTimeout(() => setIsCuddling(false), 6500);
      }

      if (Math.random() < 0.55) {
        const chosenSlot: PartnerSlot = Math.random() < 0.5 ? 'partner_1' : 'partner_2';
        const line = AUTO_SPEECH_LINES[Math.floor(Math.random() * AUTO_SPEECH_LINES.length)];
        setAutoBubble({ slot: chosenSlot, text: line });
        setTimeout(() => setAutoBubble(null), 4200);
      }
    }, 11000);

    return () => {
      clearInterval(frameTimer);
      clearInterval(roamTimer);
      clearInterval(cozyTimer);
    };
  }, [partner1.isOnline, partner2.isOnline, partner1.mood, partner2.mood, isFocusing]);

  // Yarn ball toss & chase animation
  const tossYarnBall = () => {
    setYarnActive(true);
    let bounces = 0;
    const iv = setInterval(() => {
      bounces++;
      const nextX = bounces % 2 === 0 ? 30 + Math.random() * 14 : 56 + Math.random() * 14;
      setYarnX(Math.round(nextX));
      if (bounces >= 7) {
        clearInterval(iv);
        setTimeout(() => setYarnActive(false), 1800);
      }
    }, 1100);
  };

  // Drag handlers for picking up & playing with either cat
  const handleCatPointerDown = (slot: PartnerSlot, e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    dragMovedRef.current = false;
    setDraggingSlot(slot);
  };

  const handleCatPointerMove = (slot: PartnerSlot, e: React.PointerEvent) => {
    if (draggingSlot !== slot || !roomRef.current) return;
    dragMovedRef.current = true;
    const rect = roomRef.current.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const bottomPx = Math.max(10, Math.min(145, rect.bottom - e.clientY - 18));
    setDroppedPos((prev) => ({
      ...prev,
      [slot]: { xPct, bottomPx, expiresAt: Date.now() + 9000 },
    }));
  };

  const handleCatPointerUp = (slot: PartnerSlot) => {
    if (draggingSlot !== slot) return;
    setDraggingSlot(null);

    if (!dragMovedRef.current) {
      // It was a click rather than a drag!
      if (slot !== mySlot) {
        onPetPartner();
      } else {
        const me = mySlot === 'partner_1' ? partner1 : partner2;
        setBubbleDraft(me.speechBubble || '');
        setEditingMyBubble(true);
      }
    }
  };

  const nowTs = Date.now();
  const computeSpot = (p: PartnerProfile, idx: 0 | 1, roam: { x: number; flip: boolean }): CatSpot => {
    const custom = droppedPos[p.slot];
    if (draggingSlot === p.slot && custom) {
      return { xPct: custom.xPct, bottomPx: custom.bottomPx, flipX: false, pose: 'held', propBadge: '💕' };
    }
    if (custom && custom.expiresAt > nowTs) {
      return { xPct: custom.xPct, bottomPx: Math.min(custom.bottomPx, 48), flipX: idx === 1, pose: 'sit', propBadge: '🐾' };
    }
    if (yarnActive) {
      return {
        xPct: idx === 0 ? Math.max(16, yarnX - 11) : Math.min(84, yarnX + 11),
        bottomPx: 18,
        flipX: idx === 1,
        pose: 'walk',
        propBadge: '🧶',
      };
    }
    if (isCuddling) {
      return {
        xPct: idx === 0 ? 45 : 55,
        bottomPx: 18,
        flipX: idx === 1,
        pose: 'sit',
        propBadge: idx === 0 ? '💞' : undefined,
      };
    }
    return getMoodBehavior(p.mood, isFocusing, idx, roam.x, roam.flip);
  };

  const spot1 = computeSpot(partner1, 0, cat1Roam);
  const spot2 = computeSpot(partner2, 1, cat2Roam);

  const effectiveSky = resolveEffectiveSky(skyMode);
  const [skyTop, skyBottom] = SKY_GRADIENTS[effectiveSky];
  const hasDecor = (id: RoomDecorId) => placedDecor.includes(id);

  const wallBg = darkMode ? '#221a2d' : '#f7edf2';
  const wainscotBg = darkMode ? '#30243d' : '#ead9e3';
  const floorBg = darkMode ? '#3e2d3b' : '#d6b8a6';
  const couchColor = darkMode ? '#7c4d73' : '#d482a7';
  const couchShade = darkMode ? '#573352' : '#b36188';
  const deskWood = darkMode ? '#6b4735' : '#b57b56';
  const rugColor = theme.accent;
  const isLampOn = isFocusing || partner1.mood === 'focused' || partner2.mood === 'focused' || effectiveSky === 'night';

  const renderLiveCat = (p: PartnerProfile, spot: CatSpot) => {
    const isPartner = p.slot !== mySlot;
    const activeBubble =
      p.speechBubble || (autoBubble?.slot === p.slot ? autoBubble.text : '');

    return (
      <div
        key={p.slot}
        onPointerDown={(e) => handleCatPointerDown(p.slot, e)}
        onPointerMove={(e) => handleCatPointerMove(p.slot, e)}
        onPointerUp={() => handleCatPointerUp(p.slot)}
        style={{
          position: 'absolute',
          left: `${spot.xPct}%`,
          bottom: spot.bottomPx,
          transform: 'translateX(-50%)',
          transition: draggingSlot === p.slot ? 'none' : 'left 1.8s ease-in-out, bottom 0.5s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: draggingSlot === p.slot ? 10 : 4,
          touchAction: 'none',
          cursor: draggingSlot === p.slot ? 'grabbing' : 'grab',
        }}
      >
        {/* Pixel Speech Bubble */}
        {activeBubble && draggingSlot !== p.slot && (
          <div
            style={{
              marginBottom: 2,
              padding: '2px 6px',
              borderRadius: 6,
              background: darkMode ? '#140f1d' : '#ffffff',
              color: darkMode ? '#ffffff' : '#18181b',
              border: `1.5px solid ${theme.borderBright}`,
              fontSize: 9.5,
              fontWeight: 700,
              whiteSpace: 'nowrap',
              maxWidth: 115,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
            }}
          >
            {activeBubble}
          </div>
        )}

        {/* Mood Action Bubble */}
        {spot.propBadge && !activeBubble && (
          <div
            className={spot.pose === 'sleep' ? 'zzz-float' : 'cloud-bob'}
            style={{
              fontSize: 13,
              lineHeight: 1,
              marginBottom: -4,
              pointerEvents: 'none',
              filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.45))',
            }}
          >
            {spot.propBadge}
          </div>
        )}

        <PixelCat
          catStyle={p.catStyle}
          hat={p.catHat}
          mood={p.mood}
          season={season}
          pose={spot.pose}
          walkFrame={walkFrame}
          isFocusing={isFocusing}
          flipX={spot.flipX}
          size={54}
          title={
            isPartner
              ? `Drag to play with ${p.nickname}'s cat, or click to pet/treat!`
              : `Drag to move your cat, or click to set a speech bubble!`
          }
        />

        {/* Name Pill + Live Online Dot */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            marginTop: -3,
            padding: '1px 5px',
            borderRadius: 4,
            background: darkMode ? 'rgba(15,10,22,0.78)' : 'rgba(255,255,255,0.86)',
          }}
        >
          <span
            className={p.isOnline ? 'presence-dot-online' : 'presence-dot-offline'}
            title={p.isOnline ? 'Online now' : 'Away'}
          />
          <span className="pixel-font" style={{ fontSize: 9.5, color: theme.text }}>
            {p.nickname}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div
      ref={roomRef}
      className="pixel-card"
      style={{
        position: 'relative',
        height: 224,
        flexShrink: 0,
        overflow: 'hidden',
        background: wallBg,
      }}
    >
      {/* Top-Left Paw Coin Pill -> Opens Cozy Shop & Wardrobe */}
      <button
        type="button"
        onClick={onOpenShop}
        className="pixel-badge"
        title="Open Cozy Room Shop & Cat Wardrobe"
        style={{
          position: 'absolute',
          top: 7,
          left: 8,
          zIndex: 7,
          cursor: 'pointer',
          padding: '2px 7px',
        }}
      >
        🪙 {pawCoins} · 🛍️
      </button>

      {/* Top-Right Yarn Ball Play Button */}
      <button
        type="button"
        onClick={tossYarnBall}
        className="pixel-badge"
        title="Toss a yarn ball for both cats to play!"
        style={{
          position: 'absolute',
          top: 7,
          right: 8,
          zIndex: 7,
          cursor: 'pointer',
          padding: '2px 7px',
        }}
      >
        🧶 PLAY
      </button>

      {/* Unlockable Decor: Fairy String Lights */}
      {hasDecor('fairy-lights') && (
        <svg
          width="100%"
          height="24"
          viewBox="0 0 360 24"
          preserveAspectRatio="none"
          style={{ position: 'absolute', top: 0, left: 0, zIndex: 1, pointerEvents: 'none' }}
        >
          <path d="M0,4 Q90,18 180,6 T360,8" fill="none" stroke="#94a3b8" strokeWidth="1.5" />
          {[32, 76, 120, 168, 214, 260, 306, 340].map((cx, i) => (
            <rect
              key={cx}
              x={cx}
              y={i % 2 === 0 ? 9 : 12}
              width="5"
              height="5"
              fill={i % 2 === 0 ? '#fef08a' : '#ff9ec4'}
            />
          ))}
        </svg>
      )}

      {/* Back Wall Wainscoting + Pixel Floor */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 52,
          height: 36,
          background: wainscotBg,
          borderTop: `2px solid ${theme.border}`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: 52,
          background: floorBg,
          borderTop: `2px solid ${theme.border}`,
        }}
      />

      {/* Unlockable Decor: Pixel Heart Wall Art (left of window) */}
      {hasDecor('heart-frame') && (
        <svg
          width="32"
          height="32"
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          style={{ position: 'absolute', top: 44, left: 32, zIndex: 1 }}
        >
          <rect x="1" y="1" width="14" height="14" fill="#b57b56" />
          <rect x="3" y="3" width="10" height="10" fill="#fff1f5" />
          <rect x="5" y="5" width="2" height="2" fill="#fb7185" />
          <rect x="9" y="5" width="2" height="2" fill="#fb7185" />
          <rect x="4" y="6" width="8" height="3" fill="#fb7185" />
          <rect x="6" y="9" width="4" height="2" fill="#fb7185" />
          <rect x="7" y="11" width="2" height="1" fill="#fb7185" />
        </svg>
      )}

      {/* Unlockable Decor: Cozy Fireplace (right wall) */}
      {hasDecor('fireplace') && (
        <svg
          width="46"
          height="46"
          viewBox="0 0 24 24"
          shapeRendering="crispEdges"
          style={{ position: 'absolute', right: 86, bottom: 52, zIndex: 1 }}
        >
          <rect x="2" y="2" width="20" height="3" fill="#9a6b52" />
          <rect x="4" y="5" width="16" height="19" fill="#7c4a3a" />
          <rect x="7" y="10" width="10" height="14" fill="#1e1b2e" />
          <rect x="9" y="16" width="6" height="6" fill="#f97316" />
          <rect x="10" y={walkFrame === 0 ? 13 : 14} width="4" height="5" fill="#facc15" />
        </svg>
      )}

      {/* 4-Season Living Room Window with Automatic Day/Night Sky */}
      <div
        style={{
          position: 'absolute',
          top: 16,
          left: '50%',
          transform: 'translateX(-50%)',
          width: 136,
          height: 86,
          borderRadius: 5,
          border: `3px solid ${deskWood}`,
          overflow: 'hidden',
          background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 100%)`,
          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.35)',
        }}
      >
        {/* Sun / Moon / Stars */}
        {effectiveSky === 'night' ? (
          <>
            <div style={{ position: 'absolute', top: 9, right: 12, width: 12, height: 12, borderRadius: 2, background: '#fef08a' }} />
            <div style={{ position: 'absolute', top: 14, left: 16, width: 2, height: 2, background: '#ffffff' }} />
            <div style={{ position: 'absolute', top: 28, left: 42, width: 2, height: 2, background: '#fde047' }} />
            <div style={{ position: 'absolute', top: 18, right: 44, width: 2, height: 2, background: '#ffffff' }} />
          </>
        ) : (
          <>
            <div
              style={{
                position: 'absolute',
                top: effectiveSky === 'day' ? 10 : 38,
                right: 14,
                width: 15,
                height: 15,
                borderRadius: 3,
                background: effectiveSky === 'sunset' ? '#fb7185' : '#fde047',
              }}
            />
            <div style={{ position: 'absolute', top: 18, left: 14, width: 24, height: 7, borderRadius: 2, background: 'rgba(255,255,255,0.65)' }} />
          </>
        )}
        <SeasonParticles season={season} darkMode={effectiveSky === 'night'} density={18} />
        <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 3, marginLeft: -1.5, background: deskWood, zIndex: 2 }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 3, marginTop: -1.5, background: deskWood, zIndex: 2 }} />
      </div>

      {/* Unlockable Decor: Mini Cat Tree */}
      {hasDecor('cat-tree') && (
        <svg
          width="34"
          height="54"
          viewBox="0 0 18 28"
          shapeRendering="crispEdges"
          style={{ position: 'absolute', left: 118, bottom: 38, zIndex: 1 }}
        >
          <rect x="2" y="25" width="14" height="3" fill="#d6b48c" />
          <rect x="7" y="10" width="4" height="15" fill="#b89065" />
          <rect x="1" y="7" width="16" height="4" fill="#e8cfa8" />
          <rect x="3" y="4" width="12" height="3" fill="#d6b48c" />
        </svg>
      )}

      {/* Unlockable Decor: Sakura Bonsai */}
      {hasDecor('sakura-bonsai') && (
        <svg
          width="32"
          height="36"
          viewBox="0 0 16 18"
          shapeRendering="crispEdges"
          style={{ position: 'absolute', right: 98, bottom: 32, zIndex: 2 }}
        >
          <rect x="4" y="13" width="8" height="5" fill="#b45309" />
          <rect x="7" y="8" width="2" height="5" fill="#5c3a47" />
          <rect x="3" y="3" width="10" height="5" fill="#ff9ec4" />
          <rect x="5" y="1" width="6" height="3" fill="#ffc7dd" />
        </svg>
      )}

      {/* Cozy Rug on Floor */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          bottom: 10,
          transform: 'translateX(-50%)',
          width: 146,
          height: 22,
          borderRadius: 6,
          background: rugColor,
          opacity: 0.35,
          border: `2px dashed ${theme.borderBright}`,
        }}
      />

      {/* Pixel Couch (Left) */}
      <svg
        width="108"
        height="56"
        viewBox="0 0 46 24"
        shapeRendering="crispEdges"
        style={{ position: 'absolute', left: 10, bottom: 26, zIndex: 2 }}
      >
        <rect x="4" y="4" width="38" height="10" fill={couchColor} />
        <rect x="6" y="6" width="16" height="6" fill={couchShade} />
        <rect x="24" y="6" width="16" height="6" fill={couchShade} />
        <rect x="1" y="9" width="5" height="11" fill={couchColor} />
        <rect x="40" y="9" width="5" height="11" fill={couchColor} />
        <rect x="5" y="13" width="36" height="7" fill={couchColor} />
        <rect x="5" y="18" width="36" height="2" fill={couchShade} />
        <rect x="3" y="20" width="3" height="3" fill={deskWood} />
        <rect x="40" y="20" width="3" height="3" fill={deskWood} />
        <rect x="7" y="9" width="6" height="5" fill="#fde047" />
      </svg>

      {/* Study Desk + Lamp + Optional Fish Bowl (Right) */}
      <svg
        width="88"
        height="62"
        viewBox="0 0 38 27"
        shapeRendering="crispEdges"
        style={{ position: 'absolute', right: 10, bottom: 26, zIndex: 2 }}
      >
        <rect x="28" y="4" width="5" height="3" fill={isLampOn ? '#fde047' : '#94a3b8'} />
        <rect x="30" y="7" width="2" height="5" fill="#64748b" />
        <rect x="28" y="12" width="6" height="1" fill="#475569" />
        {isLampOn && <rect x="25" y="7" width="10" height="6" fill="rgba(254,240,138,0.22)" />}
        {hasDecor('fish-bowl') ? (
          <>
            <rect x="3" y="7" width="7" height="6" fill="#7dd3fc" />
            <rect x={walkFrame === 0 ? 5 : 7} y="9" width="2" height="2" fill="#f97316" />
          </>
        ) : null}
        <rect x="12" y="8" width="10" height="5" fill="#38bdf8" />
        <rect x="10" y="12" width="14" height="1" fill="#94a3b8" />
        <rect x="2" y="13" width="34" height="3" fill={deskWood} />
        <rect x="4" y="16" width="3" height="10" fill={deskWood} />
        <rect x="31" y="16" width="3" height="10" fill={deskWood} />
      </svg>

      {/* Rolling Pixel Yarn Ball */}
      {yarnActive && (
        <div
          style={{
            position: 'absolute',
            left: `${yarnX}%`,
            bottom: 16,
            transform: 'translateX(-50%)',
            transition: 'left 0.9s ease-in-out',
            fontSize: 16,
            zIndex: 5,
            pointerEvents: 'none',
          }}
        >
          🧶
        </div>
      )}

      {/* Floating Nudge Bubbles */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 6,
          display: 'flex',
          gap: 6,
          pointerEvents: 'none',
        }}
      >
        {recentNudges.slice(-3).map((n) => (
          <span key={n.id} className="float-nudge" style={{ fontSize: 18 }}>
            {NUDGE_ICONS[n.type] || '💖'}
          </span>
        ))}
      </div>

      {/* Inline Custom Speech Bubble Editor (when clicking your own cat) */}
      {editingMyBubble && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSetSpeechBubble(bubbleDraft);
            setEditingMyBubble(false);
          }}
          style={{
            position: 'absolute',
            bottom: 6,
            left: 8,
            right: 8,
            zIndex: 12,
            display: 'flex',
            gap: 5,
            padding: 5,
            borderRadius: 7,
            background: darkMode ? 'rgba(18,12,26,0.96)' : 'rgba(255,255,255,0.96)',
            border: `2px solid ${theme.borderBright}`,
          }}
        >
          <input
            className="pixel-input"
            style={{ fontSize: 11.5, padding: '3px 7px' }}
            value={bubbleDraft}
            onChange={(e) => setBubbleDraft(e.target.value)}
            placeholder="Cat speech bubble (leave blank to clear)..."
            maxLength={26}
            autoFocus
          />
          <button type="submit" className="pixel-btn pixel-btn-primary" style={{ padding: '3px 8px' }}>
            SET
          </button>
          <button
            type="button"
            className="pixel-btn"
            style={{ padding: '3px 7px' }}
            onClick={() => setEditingMyBubble(false)}
          >
            ✕
          </button>
        </form>
      )}

      {/* Both Live Animated & Draggable Couple Pixel Cats */}
      {renderLiveCat(partner1, spot1)}
      {renderLiveCat(partner2, spot2)}
    </div>
  );
};
