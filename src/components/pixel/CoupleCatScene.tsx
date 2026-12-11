import React, { useEffect, useRef, useState } from 'react';
import { AUTO_SPEECH_LINES } from '../../data/shopCatalog';
import { ACTIVITIES, ROOMS, SEASONS } from '../../theme/seasons';
import {
  ActivityId,
  MoodId,
  NudgeEvent,
  PartnerProfile,
  PartnerSlot,
  RoomDecorId,
  RoomId,
  SeasonId,
  SkyMode,
} from '../../types';
import { CatPose, PixelCat } from './PixelCat';
import { SeasonParticles } from './SeasonParticles';

interface Props {
  partner1: PartnerProfile;
  partner2: PartnerProfile;
  mySlot: PartnerSlot;
  activeRoom: RoomId;
  season: SeasonId;
  skyMode: SkyMode;
  darkMode: boolean;
  isFocusing: boolean;
  pawCoins: number;
  placedDecor: RoomDecorId[];
  recentNudges: NudgeEvent[];
  onSelectRoom: (room: RoomId) => void;
  onPetPartner: () => void;
  onOpenShop: () => void;
  onSetSpeechBubble: (text: string) => void;
}

const NUDGE_ICONS: Record<string, string> = {
  heart: '💖',
  hug: '🫂💞',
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

function getPartnerRoom(p: PartnerProfile, isFocusing: boolean): RoomId {
  if (isFocusing) return 'study';
  const act = p.activity || 'chilling';
  return ACTIVITIES[act]?.room || 'living';
}

function getActivityPose(
  p: PartnerProfile,
  room: RoomId,
  slotIdx: 0 | 1,
  roamX: number,
  facingLeft: boolean,
  isFocusing: boolean
): CatSpot {
  const act: ActivityId = isFocusing ? 'locked_in' : p.activity || 'chilling';
  const mood: MoodId = p.mood;

  // Mood overrides for strong emotions inside their room
  if (mood === 'sulking') {
    return { xPct: slotIdx === 0 ? 10 : 88, bottomPx: 18, flipX: slotIdx === 1, pose: 'sulk', propBadge: '🌧️' };
  }
  if (mood === 'mad' || mood === 'stressed') {
    return { xPct: roamX, bottomPx: 18, flipX: facingLeft, pose: 'stomp', propBadge: '💢' };
  }

  if (room === 'living') {
    if (act === 'gaming') {
      return { xPct: slotIdx === 0 ? 63 : 78, bottomPx: 22, flipX: false, pose: 'gaming', propBadge: '🎮' };
    }
    if (mood === 'sleepy' || mood === 'tired') {
      return { xPct: slotIdx === 0 ? 15 : 29, bottomPx: 38, flipX: slotIdx === 1, pose: 'sleep', propBadge: '💤' };
    }
    return { xPct: roamX, bottomPx: 18, flipX: facingLeft, pose: 'walk', propBadge: mood === 'sad' ? '💧' : mood === 'shy' ? '💗' : undefined };
  }

  if (room === 'kitchen') {
    if (act === 'eating') {
      return { xPct: slotIdx === 0 ? 62 : 76, bottomPx: 28, flipX: slotIdx === 1, pose: 'eating', propBadge: '🍜' };
    }
    return { xPct: slotIdx === 0 ? 28 : 42, bottomPx: 28, flipX: false, pose: 'cooking', propBadge: '☕' };
  }

  if (room === 'bathroom') {
    if (act === 'shower') {
      return { xPct: slotIdx === 0 ? 74 : 83, bottomPx: 36, flipX: slotIdx === 1, pose: 'shower', propBadge: '🫧' };
    }
    return { xPct: slotIdx === 0 ? 15 : 22, bottomPx: 42, flipX: false, pose: 'toilet', propBadge: '📱' };
  }

  // Study / Bedroom
  if (act === 'napping' || mood === 'sleepy' || mood === 'tired') {
    return { xPct: slotIdx === 0 ? 18 : 29, bottomPx: 38, flipX: false, pose: 'bed', propBadge: '💤' };
  }
  return { xPct: slotIdx === 0 ? 68 : 80, bottomPx: 34, flipX: false, pose: 'study', propBadge: '💻' };
}

const ROOM_ORDER: RoomId[] = ['living', 'kitchen', 'bathroom', 'study'];

export const CoupleCatScene: React.FC<Props> = ({
  partner1,
  partner2,
  mySlot,
  activeRoom,
  season,
  skyMode,
  darkMode,
  isFocusing,
  pawCoins,
  placedDecor,
  recentNudges,
  onSelectRoom,
  onPetPartner,
  onOpenShop,
  onSetSpeechBubble,
}) => {
  const theme = darkMode ? SEASONS[season].dark : SEASONS[season].light;
  const roomRef = useRef<HTMLDivElement | null>(null);

  const [walkFrame, setWalkFrame] = useState<0 | 1>(0);
  const [cat1Roam, setCat1Roam] = useState({ x: 34, flip: false });
  const [cat2Roam, setCat2Roam] = useState({ x: 60, flip: true });
  const [isCuddling, setIsCuddling] = useState(false);

  const [yarnActive, setYarnActive] = useState(false);
  const [yarnX, setYarnX] = useState(50);

  const [autoBubble, setAutoBubble] = useState<{ slot: PartnerSlot; text: string } | null>(null);
  const [editingMyBubble, setEditingMyBubble] = useState(false);
  const [bubbleDraft, setBubbleDraft] = useState('');

  const [draggingSlot, setDraggingSlot] = useState<PartnerSlot | null>(null);
  const [dragState, setDragState] = useState<
    Partial<Record<PartnerSlot, { xPct: number; bottomPx: number; phase: 'held' | 'landed' | 'returning' }>>
  >({});
  const dragTimersRef = useRef<Partial<Record<PartnerSlot, ReturnType<typeof setTimeout>[]>>>({});
  const dragMovedRef = useRef(false);

  const clearDragTimers = (slot: PartnerSlot) => {
    const timers = dragTimersRef.current[slot] || [];
    timers.forEach((t) => clearTimeout(t));
    dragTimersRef.current[slot] = [];
  };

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

    const cozyTimer = setInterval(() => {
      const bothOnline = Boolean(partner1.isOnline && partner2.isOnline);
      const calm1 = ['happy', 'shy'].includes(partner1.mood);
      const calm2 = ['happy', 'shy'].includes(partner2.mood);
      if (bothOnline && calm1 && calm2 && !isFocusing && Math.random() < 0.35) {
        setIsCuddling(true);
        setTimeout(() => setIsCuddling(false), 6000);
      }

      if (Math.random() < 0.55) {
        const chosenSlot: PartnerSlot = Math.random() < 0.5 ? 'partner_1' : 'partner_2';
        const line = AUTO_SPEECH_LINES[Math.floor(Math.random() * AUTO_SPEECH_LINES.length)];
        setAutoBubble({ slot: chosenSlot, text: line });
        setTimeout(() => setAutoBubble(null), 4000);
      }
    }, 10000);

    return () => {
      clearInterval(frameTimer);
      clearInterval(roamTimer);
      clearInterval(cozyTimer);
    };
  }, [partner1.isOnline, partner2.isOnline, partner1.mood, partner2.mood, isFocusing]);

  const tossYarnBall = () => {
    onSelectRoom('living');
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

  const handleCatPointerDown = (slot: PartnerSlot, e: React.PointerEvent) => {
    e.stopPropagation();
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    clearDragTimers(slot);
    dragMovedRef.current = false;
    setDraggingSlot(slot);
  };

  const handleCatPointerMove = (slot: PartnerSlot, e: React.PointerEvent) => {
    if (draggingSlot !== slot || !roomRef.current) return;
    dragMovedRef.current = true;
    const rect = roomRef.current.getBoundingClientRect();
    const xPct = Math.max(8, Math.min(92, ((e.clientX - rect.left) / rect.width) * 100));
    const bottomPx = Math.max(10, Math.min(145, rect.bottom - e.clientY - 18));
    setDragState((prev) => ({
      ...prev,
      [slot]: { xPct, bottomPx, phase: 'held' },
    }));
  };

  const handleCatPointerUp = (slot: PartnerSlot) => {
    if (draggingSlot !== slot) return;
    setDraggingSlot(null);

    if (!dragMovedRef.current) {
      if (slot !== mySlot) {
        onPetPartner();
      } else {
        const me = mySlot === 'partner_1' ? partner1 : partner2;
        setBubbleDraft(me.speechBubble || '');
        setEditingMyBubble(true);
      }
      return;
    }

    // 1. Land with cute bounce where dropped (~2 seconds)
    setDragState((prev) => {
      const cur = prev[slot];
      if (!cur) return prev;
      return { ...prev, [slot]: { ...cur, bottomPx: 18, phase: 'landed' } };
    });

    // 2. After 2s, visibly trot back to the cat's selected activity/mood spot!
    const t1 = setTimeout(() => {
      setDragState((prev) => {
        const cur = prev[slot];
        if (!cur) return prev;
        return { ...prev, [slot]: { ...cur, phase: 'returning' } };
      });
    }, 2000);

    // 3. Arrive at activity spot and resume full activity animation
    const t2 = setTimeout(() => {
      setDragState((prev) => {
        const copy = { ...prev };
        delete copy[slot];
        return copy;
      });
    }, 3500);

    dragTimersRef.current[slot] = [t1, t2];
  };

  const nowTs = Date.now();
  const hugActive =
    (partner1.hugExpiresAt && new Date(partner1.hugExpiresAt).getTime() > nowTs) ||
    (partner2.hugExpiresAt && new Date(partner2.hugExpiresAt).getTime() > nowTs);

  const p1Room: RoomId = hugActive ? 'living' : getPartnerRoom(partner1, isFocusing);
  const p2Room: RoomId = hugActive ? 'living' : getPartnerRoom(partner2, isFocusing);

  const computeSpot = (p: PartnerProfile, idx: 0 | 1, roam: { x: number; flip: boolean }): CatSpot => {
    const baseTarget = hugActive || isCuddling
      ? {
          xPct: idx === 0 ? 45 : 55,
          bottomPx: 18,
          flipX: idx === 1,
          pose: 'hug' as CatPose,
          propBadge: idx === 0 ? '🫂💞' : undefined,
        }
      : yarnActive && activeRoom === 'living'
      ? {
          xPct: idx === 0 ? Math.max(16, yarnX - 11) : Math.min(84, yarnX + 11),
          bottomPx: 18,
          flipX: idx === 1,
          pose: 'walk' as CatPose,
          propBadge: '🧶',
        }
      : getActivityPose(p, activeRoom, idx, roam.x, roam.flip, isFocusing);

    const ds = dragState[p.slot];
    if (ds?.phase === 'held') {
      return { xPct: ds.xPct, bottomPx: ds.bottomPx, flipX: false, pose: 'held', propBadge: '💕' };
    }
    if (ds?.phase === 'landed') {
      return { xPct: ds.xPct, bottomPx: 18, flipX: idx === 1, pose: 'sit', propBadge: '🐾' };
    }
    if (ds?.phase === 'returning') {
      return {
        xPct: baseTarget.xPct,
        bottomPx: baseTarget.bottomPx,
        flipX: baseTarget.xPct < ds.xPct,
        pose: 'walk',
        propBadge: '🐾',
      };
    }
    return baseTarget;
  };

  const effectiveSky = resolveEffectiveSky(skyMode);
  const [skyTop, skyBottom] = SKY_GRADIENTS[effectiveSky];
  const hasDecor = (id: RoomDecorId) => placedDecor.includes(id);

  const wallBg =
    activeRoom === 'bathroom'
      ? darkMode
        ? '#1a2738'
        : '#e8f4fc'
      : activeRoom === 'kitchen'
      ? darkMode
        ? '#29201c'
        : '#fdf4eb'
      : darkMode
      ? '#221a2d'
      : '#f7edf2';
  const wainscotBg =
    activeRoom === 'bathroom'
      ? darkMode
        ? '#24384f'
        : '#cde6f7'
      : activeRoom === 'kitchen'
      ? darkMode
        ? '#3b2c25'
        : '#f2dec9'
      : darkMode
      ? '#30243d'
      : '#ead9e3';
  const floorBg =
    activeRoom === 'bathroom'
      ? darkMode
        ? '#2b3e52'
        : '#b8d7eb'
      : darkMode
      ? '#3e2d3b'
      : '#d6b8a6';
  const couchColor = darkMode ? '#7c4d73' : '#d482a7';
  const couchShade = darkMode ? '#573352' : '#b36188';
  const deskWood = darkMode ? '#6b4735' : '#b57b56';
  const rugColor = theme.accent;
  const isGamingNow = partner1.activity === 'gaming' || partner2.activity === 'gaming';
  const isEatingNow = partner1.activity === 'eating' || partner2.activity === 'eating';
  const isShoweringNow = partner1.activity === 'shower' || partner2.activity === 'shower';
  const isLampOn =
    isFocusing ||
    partner1.activity === 'locked_in' ||
    partner2.activity === 'locked_in' ||
    effectiveSky === 'night';

  const renderLiveCat = (p: PartnerProfile, idx: 0 | 1, roam: { x: number; flip: boolean }) => {
    const myActualRoom = idx === 0 ? p1Room : p2Room;
    const isVisibleHere = hugActive || myActualRoom === activeRoom;
    if (!isVisibleHere) return null;

    const spot = computeSpot(p, idx, roam);
    const isPartner = p.slot !== mySlot;
    const activeBubble = p.speechBubble || (autoBubble?.slot === p.slot ? autoBubble.text : '');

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
          transition: draggingSlot === p.slot ? 'none' : 'left 1.4s ease-in-out, bottom 0.5s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: draggingSlot === p.slot ? 10 : 4,
          touchAction: 'none',
          cursor: draggingSlot === p.slot ? 'grabbing' : 'grab',
        }}
      >
        {activeBubble && draggingSlot !== p.slot && !hugActive && (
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

        {spot.propBadge && (hugActive || !activeBubble) && (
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
          <span className={p.isOnline ? 'presence-dot-online' : 'presence-dot-offline'} />
          <span className="pixel-font" style={{ fontSize: 9.5, color: theme.text }}>
            {p.nickname}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, flexShrink: 0 }}>
      {/* Room Switcher Bar showing where each cat is */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4 }}>
        {ROOM_ORDER.map((rid) => {
          const r = ROOMS[rid];
          const p1Here = p1Room === rid;
          const p2Here = p2Room === rid;
          const active = activeRoom === rid;
          return (
            <button
              key={rid}
              type="button"
              onClick={() => onSelectRoom(rid)}
              className={`pixel-btn ${active ? 'pixel-btn-primary' : ''}`}
              style={{
                padding: '3px 4px',
                fontSize: 10,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 3,
              }}
            >
              <span>{r.emoji}</span>
              <span>{r.label}</span>
              {(p1Here || p2Here) && (
                <span style={{ fontSize: 8.5, opacity: 0.9 }}>
                  {p1Here && p2Here ? '🐾🐾' : '🐾'}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Interactive Pixel Room Canvas */}
      <div
        ref={roomRef}
        className="pixel-card"
        style={{
          position: 'relative',
          height: 214,
          overflow: 'hidden',
          background: wallBg,
        }}
      >
        {/* Top-Left Paw Coin Shop Pill */}
        <button
          type="button"
          onClick={onOpenShop}
          className="pixel-badge"
          title="Open Cozy Room Shop & Cat Wardrobe"
          style={{ position: 'absolute', top: 7, left: 8, zIndex: 7, cursor: 'pointer', padding: '2px 7px' }}
        >
          🪙 {pawCoins} · 🛍️
        </button>

        {/* Top-Right Yarn Ball Play Button */}
        <button
          type="button"
          onClick={tossYarnBall}
          className="pixel-badge"
          title="Toss a yarn ball for both cats in Living Room!"
          style={{ position: 'absolute', top: 7, right: 8, zIndex: 7, cursor: 'pointer', padding: '2px 7px' }}
        >
          🧶 PLAY
        </button>

        {/* Back Wall Wainscoting + Floor */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 50,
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
            height: 50,
            background: floorBg,
            borderTop: `2px solid ${theme.border}`,
          }}
        />

        {/* ============ ROOM 1: LIVING ROOM (Couch + Day/Night Window + TV/Gaming) ============ */}
        {activeRoom === 'living' && (
          <>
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
                  <rect key={cx} x={cx} y={i % 2 === 0 ? 9 : 12} width="5" height="5" fill={i % 2 === 0 ? '#fef08a' : '#ff9ec4'} />
                ))}
              </svg>
            )}

            {hasDecor('fireplace') && (
              <svg
                width="44"
                height="44"
                viewBox="0 0 24 24"
                shapeRendering="crispEdges"
                style={{ position: 'absolute', left: 108, bottom: 50, zIndex: 1 }}
              >
                <rect x="2" y="2" width="20" height="3" fill="#9a6b52" />
                <rect x="4" y="5" width="16" height="19" fill="#7c4a3a" />
                <rect x="7" y="10" width="10" height="14" fill="#1e1b2e" />
                <rect x="9" y="16" width="6" height="6" fill="#f97316" />
                <rect x="10" y={walkFrame === 0 ? 13 : 14} width="4" height="5" fill="#facc15" />
              </svg>
            )}

            {/* Day/Night Seasonal Window */}
            <div
              style={{
                position: 'absolute',
                top: 16,
                left: '47%',
                transform: 'translateX(-50%)',
                width: 126,
                height: 82,
                borderRadius: 5,
                border: `3px solid ${deskWood}`,
                overflow: 'hidden',
                background: `linear-gradient(180deg, ${skyTop} 0%, ${skyBottom} 100%)`,
                boxShadow: 'inset 0 0 10px rgba(0,0,0,0.35)',
              }}
            >
              {effectiveSky === 'night' ? (
                <>
                  <div style={{ position: 'absolute', top: 8, right: 12, width: 12, height: 12, borderRadius: 2, background: '#fef08a' }} />
                  <div style={{ position: 'absolute', top: 14, left: 16, width: 2, height: 2, background: '#ffffff' }} />
                  <div style={{ position: 'absolute', top: 28, left: 42, width: 2, height: 2, background: '#fde047' }} />
                </>
              ) : (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      top: effectiveSky === 'day' ? 10 : 34,
                      right: 14,
                      width: 14,
                      height: 14,
                      borderRadius: 3,
                      background: effectiveSky === 'sunset' ? '#fb7185' : '#fde047',
                    }}
                  />
                  <div style={{ position: 'absolute', top: 18, left: 12, width: 22, height: 6, borderRadius: 2, background: 'rgba(255,255,255,0.65)' }} />
                </>
              )}
              <SeasonParticles season={season} darkMode={effectiveSky === 'night'} density={16} />
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: '50%', width: 3, marginLeft: -1.5, background: deskWood, zIndex: 2 }} />
              <div style={{ position: 'absolute', left: 0, right: 0, top: '50%', height: 3, marginTop: -1.5, background: deskWood, zIndex: 2 }} />
            </div>

            {/* Rug */}
            <div
              style={{
                position: 'absolute',
                left: '48%',
                bottom: 10,
                transform: 'translateX(-50%)',
                width: 136,
                height: 20,
                borderRadius: 6,
                background: rugColor,
                opacity: 0.35,
                border: `2px dashed ${theme.borderBright}`,
              }}
            />

            {/* Couch (Left) */}
            <svg width="98" height="52" viewBox="0 0 46 24" shapeRendering="crispEdges" style={{ position: 'absolute', left: 8, bottom: 26, zIndex: 2 }}>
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

            {/* TV & Gaming Console Stand (Right) */}
            <svg width="86" height="66" viewBox="0 0 42 32" shapeRendering="crispEdges" style={{ position: 'absolute', right: 8, bottom: 24, zIndex: 2 }}>
              {/* Optional RGB Backlight Upgrade */}
              {hasDecor('arcade-tv') && (
                <rect x="4" y="2" width="34" height="18" fill={walkFrame === 0 ? 'rgba(236,72,153,0.3)' : 'rgba(56,189,248,0.3)'} />
              )}
              {/* TV Frame */}
              <rect x="6" y="4" width="30" height="15" fill="#18181b" />
              <rect x="8" y="6" width="26" height="11" fill={isGamingNow ? '#1e3a8a' : '#27272a'} />
              {isGamingNow && (
                <>
                  <rect x={walkFrame === 0 ? 11 : 14} y="10" width="4" height="4" fill="#4ade80" />
                  <rect x="20" y="8" width="5" height="3" fill="#facc15" />
                  <rect x="26" y="12" width="4" height="3" fill="#fb7185" />
                </>
              )}
              {/* TV Stand & Console */}
              <rect x="18" y="19" width="6" height="2" fill="#52525b" />
              <rect x="4" y="21" width="34" height="9" fill={deskWood} />
              <rect x="7" y="23" width="12" height="3" fill="#334155" />
              <rect x="24" y="23" width="10" height="3" fill="#475569" />
              {hasDecor('arcade-tv') && (
                <>
                  <rect x="10" y="20" width="4" height="2" fill="#f43f5e" />
                  <rect x="27" y="20" width="4" height="2" fill="#38bdf8" />
                </>
              )}
            </svg>
          </>
        )}

        {/* ============ ROOM 2: KITCHEN (Fridge + Stove + Dining Table + Coffee/Boba) ============ */}
        {activeRoom === 'kitchen' && (
          <>
            {/* Pixel Fridge (Left) */}
            <svg width="56" height="92" viewBox="0 0 28 46" shapeRendering="crispEdges" style={{ position: 'absolute', left: 14, bottom: 42, zIndex: 2 }}>
              <rect x="3" y="2" width="22" height="42" fill="#e2e8f0" />
              <rect x="5" y="4" width="18" height="14" fill="#f8fafc" />
              <rect x="5" y="20" width="18" height="22" fill="#f1f5f9" />
              <rect x="20" y="9" width="2" height="6" fill="#94a3b8" />
              <rect x="20" y="24" width="2" height="8" fill="#94a3b8" />
              {/* Cute fridge magnet */}
              <rect x="8" y="8" width="3" height="3" fill="#fb7185" />
            </svg>

            {/* Kitchen Counter & Stove (Center-Left) */}
            <svg width="114" height="64" viewBox="0 0 56 32" shapeRendering="crispEdges" style={{ position: 'absolute', left: 76, bottom: 42, zIndex: 2 }}>
              <rect x="2" y="14" width="52" height="16" fill="#b57b56" />
              <rect x="2" y="12" width="52" height="3" fill="#f1f5f9" />
              {/* Stove & Steaming Pot */}
              <rect x="6" y="10" width="14" height="2" fill="#334155" />
              <rect x="8" y="5" width="10" height="5" fill="#94a3b8" />
              <rect x="10" y={walkFrame === 0 ? 2 : 1} width="2" height="2" fill="rgba(255,255,255,0.6)" />
              <rect x="14" y={walkFrame === 1 ? 2 : 1} width="2" height="2" fill="rgba(255,255,255,0.6)" />
              {/* Optional Espresso & Boba Bar Upgrade */}
              {hasDecor('espresso-bar') && (
                <>
                  <rect x="24" y="4" width="10" height="8" fill="#475569" />
                  <rect x="27" y="7" width="4" height="4" fill="#fef08a" />
                  <rect x="37" y="6" width="5" height="6" fill="#ff9ec4" />
                  <rect x="39" y="3" width="1" height="3" fill="#18181b" />
                </>
              )}
              {/* Optional Kitchen Sakura Bonsai */}
              {hasDecor('sakura-bonsai') && (
                <>
                  <rect x="44" y="8" width="6" height="4" fill="#b45309" />
                  <rect x="43" y="2" width="8" height="5" fill="#ff9ec4" />
                </>
              )}
            </svg>

            {/* Dining Table & Chairs (Right) */}
            <svg width="118" height="56" viewBox="0 0 58 28" shapeRendering="crispEdges" style={{ position: 'absolute', right: 12, bottom: 20, zIndex: 2 }}>
              <rect x="4" y="12" width="8" height="14" fill="#9a6b52" />
              <rect x="46" y="12" width="8" height="14" fill="#9a6b52" />
              <rect x="12" y="11" width="34" height="3" fill={deskWood} />
              <rect x="16" y="14" width="3" height="12" fill={deskWood} />
              <rect x="39" y="14" width="3" height="12" fill={deskWood} />
              {/* Ramen bowls when eating */}
              {isEatingNow && (
                <>
                  <rect x="18" y="7" width="8" height="4" fill="#fb7185" />
                  <rect x="20" y="6" width="4" height="2" fill="#fde047" />
                  <rect x="32" y="7" width="8" height="4" fill="#38bdf8" />
                  <rect x="34" y="6" width="4" height="2" fill="#fde047" />
                </>
              )}
            </svg>
          </>
        )}

        {/* ============ ROOM 3: BATHROOM / TOILET (Toilet + Sink + Bathtub + Duckies) ============ */}
        {activeRoom === 'bathroom' && (
          <>
            {/* Pixel Toilet (Left) */}
            <svg width="64" height="72" viewBox="0 0 32 36" shapeRendering="crispEdges" style={{ position: 'absolute', left: 22, bottom: 32, zIndex: 2 }}>
              {/* Tank */}
              <rect x="6" y="6" width="12" height="14" fill="#f8fafc" />
              <rect x="5" y="5" width="14" height="2" fill="#e2e8f0" />
              <rect x="8" y="8" width="3" height="2" fill="#94a3b8" />
              {/* Bowl */}
              <rect x="6" y="20" width="16" height="7" fill="#ffffff" />
              <rect x="9" y="27" width="10" height="7" fill="#e2e8f0" />
              {/* Cute TP Roll */}
              <rect x="23" y="14" width="5" height="6" fill="#ffffff" />
              <rect x="25" y="16" width="1" height="2" fill="#cbd5e1" />
            </svg>

            {/* Vanity Mirror & Sink (Center) */}
            <svg width="74" height="84" viewBox="0 0 36 42" shapeRendering="crispEdges" style={{ position: 'absolute', left: '48%', transform: 'translateX(-50%)', bottom: 36, zIndex: 2 }}>
              {/* Mirror */}
              <rect x="8" y="3" width="20" height="16" fill="#bae6fd" />
              <rect x="7" y="2" width="22" height="18" fill="none" stroke="#94a3b8" strokeWidth="2" />
              {/* Sink */}
              <rect x="6" y="24" width="24" height="4" fill="#f8fafc" />
              <rect x="16" y="20" width="4" height="4" fill="#94a3b8" />
              <rect x="14" y="28" width="8" height="12" fill="#e2e8f0" />
              {hasDecor('bath-mat') && (
                <rect x="6" y="38" width="24" height="4" fill="#ff9ec4" />
              )}
            </svg>

            {/* Bathtub & Bubbles (Right) */}
            <svg width="106" height="58" viewBox="0 0 52 28" shapeRendering="crispEdges" style={{ position: 'absolute', right: 12, bottom: 24, zIndex: 2 }}>
              <rect x="6" y="8" width="40" height="5" fill="#7dd3fc" />
              <rect x="4" y="11" width="44" height="12" fill="#f8fafc" />
              <rect x="8" y="23" width="4" height="4" fill="#94a3b8" />
              <rect x="40" y="23" width="4" height="4" fill="#94a3b8" />
              {/* Showerhead */}
              <rect x="42" y="2" width="4" height="6" fill="#94a3b8" />
              {isShoweringNow && (
                <>
                  <rect x="12" y={walkFrame === 0 ? 4 : 3} width="5" height="4" fill="#ffffff" />
                  <rect x="22" y={walkFrame === 1 ? 3 : 5} width="6" height="4" fill="#ffffff" />
                  <rect x="33" y="4" width="4" height="4" fill="#e0f2fe" />
                </>
              )}
              {hasDecor('duck-bath') && (
                <>
                  <rect x="15" y="6" width="5" height="4" fill="#facc15" />
                  <rect x="19" y="7" width="2" height="1" fill="#f97316" />
                  <rect x="36" y="7" width="3" height="3" fill="#fef08a" />
                </>
              )}
            </svg>
          </>
        )}

        {/* ============ ROOM 4: STUDY / BEDROOM (Bed + Desk + Fish Bowl + Cat Tree + Art) ============ */}
        {activeRoom === 'study' && (
          <>
            {hasDecor('heart-frame') && (
              <svg width="32" height="32" viewBox="0 0 16 16" shapeRendering="crispEdges" style={{ position: 'absolute', top: 38, left: 32, zIndex: 1 }}>
                <rect x="1" y="1" width="14" height="14" fill="#b57b56" />
                <rect x="3" y="3" width="10" height="10" fill="#fff1f5" />
                <rect x="5" y="5" width="2" height="2" fill="#fb7185" />
                <rect x="9" y="5" width="2" height="2" fill="#fb7185" />
                <rect x="4" y="6" width="8" height="3" fill="#fb7185" />
                <rect x="6" y="9" width="4" height="2" fill="#fb7185" />
                <rect x="7" y="11" width="2" height="1" fill="#fb7185" />
              </svg>
            )}

            {hasDecor('cat-tree') && (
              <svg width="34" height="54" viewBox="0 0 18 28" shapeRendering="crispEdges" style={{ position: 'absolute', left: 132, bottom: 38, zIndex: 1 }}>
                <rect x="2" y="25" width="14" height="3" fill="#d6b48c" />
                <rect x="7" y="10" width="4" height="15" fill="#b89065" />
                <rect x="1" y="7" width="16" height="4" fill="#e8cfa8" />
                <rect x="3" y="4" width="12" height="3" fill="#d6b48c" />
              </svg>
            )}

            {/* Cozy Bed (Left) */}
            <svg width="108" height="54" viewBox="0 0 54 27" shapeRendering="crispEdges" style={{ position: 'absolute', left: 10, bottom: 26, zIndex: 2 }}>
              <rect x="2" y="6" width="6" height="18" fill={deskWood} />
              <rect x="8" y="12" width="10" height="5" fill="#ffffff" />
              <rect x="18" y="12" width="32" height="6" fill={couchColor} />
              <rect x="8" y="17" width="42" height="5" fill={couchShade} />
              <rect x="48" y="13" width="4" height="11" fill={deskWood} />
            </svg>

            {/* Study Desk + Lamp + Fish Bowl (Right) */}
            <svg width="96" height="64" viewBox="0 0 42 28" shapeRendering="crispEdges" style={{ position: 'absolute', right: 10, bottom: 26, zIndex: 2 }}>
              <rect x="31" y="4" width="5" height="3" fill={isLampOn ? '#fde047' : '#94a3b8'} />
              <rect x="33" y="7" width="2" height="5" fill="#64748b" />
              <rect x="31" y="12" width="6" height="1" fill="#475569" />
              {isLampOn && <rect x="28" y="7" width="10" height="6" fill="rgba(254,240,138,0.22)" />}
              {hasDecor('fish-bowl') && (
                <>
                  <rect x="4" y="7" width="7" height="6" fill="#7dd3fc" />
                  <rect x={walkFrame === 0 ? 6 : 8} y="9" width="2" height="2" fill="#f97316" />
                </>
              )}
              <rect x="14" y="8" width="11" height="5" fill="#38bdf8" />
              <rect x="12" y="12" width="15" height="1" fill="#94a3b8" />
              <rect x="2" y="13" width="38" height="3" fill={deskWood} />
              <rect x="4" y="16" width="3" height="10" fill={deskWood} />
              <rect x="35" y="16" width="3" height="10" fill={deskWood} />
            </svg>
          </>
        )}

        {/* Rolling Pixel Yarn Ball (Living Room) */}
        {yarnActive && activeRoom === 'living' && (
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

        {/* Floating Nudge / Hug Bubbles */}
        <div
          style={{
            position: 'absolute',
            top: 12,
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

        {/* Inline Speech Bubble Editor */}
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
              placeholder="Cat speech bubble (blank = auto)..."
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

        {/* Render whichever cats are currently in this room (or both hugging!) */}
        {renderLiveCat(partner1, 0, cat1Roam)}
        {renderLiveCat(partner2, 1, cat2Roam)}

        {/* Helpful subtle hint when one cat is in another room */}
        {p1Room !== activeRoom && p2Room !== activeRoom && !hugActive && (
          <div
            style={{
              position: 'absolute',
              bottom: 18,
              left: '50%',
              transform: 'translateX(-50%)',
              fontSize: 11,
              color: theme.textMuted,
              background: darkMode ? 'rgba(15,10,22,0.65)' : 'rgba(255,255,255,0.75)',
              padding: '3px 9px',
              borderRadius: 6,
            }}
          >
            Both cats are in other rooms — tap a room with 🐾 above!
          </div>
        )}
      </div>
    </div>
  );
};
