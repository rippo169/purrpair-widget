import React, { useEffect, useState } from 'react';
import { SEASONS } from '../../theme/seasons';
import { MoodId, NudgeEvent, PartnerProfile, SeasonId } from '../../types';
import { CatPose, PixelCat } from './PixelCat';
import { SeasonParticles } from './SeasonParticles';

interface Props {
  partner1: PartnerProfile;
  partner2: PartnerProfile;
  mySlot: 'partner_1' | 'partner_2';
  season: SeasonId;
  darkMode: boolean;
  isFocusing: boolean;
  recentNudges: NudgeEvent[];
  onPetPartner: () => void;
}

const NUDGE_ICONS: Record<string, string> = {
  heart: '💖',
  hug: '🫂',
  pet: '🐾',
  coffee: '☕',
  treat: '🐟💖',
};

interface CatSpot {
  xPct: number; // horizontal % inside room (10..86)
  bottomPx: number;
  flipX: boolean;
  pose: CatPose;
  propBadge?: string;
}

function getMoodBehavior(
  mood: MoodId,
  isFocusing: boolean,
  slotIdx: 0 | 1,
  roamX: number,
  facingLeft: boolean
): CatSpot {
  if (isFocusing || mood === 'focused') {
    // At the study desk on the right
    return {
      xPct: slotIdx === 0 ? 73 : 83,
      bottomPx: 34,
      flipX: false,
      pose: 'study',
      propBadge: '📖',
    };
  }
  if (mood === 'sleepy' || mood === 'tired') {
    // Curled up sleeping on the cozy pixel couch on the left
    return {
      xPct: slotIdx === 0 ? 15 : 28,
      bottomPx: 40,
      flipX: slotIdx === 1,
      pose: 'sleep',
      propBadge: '💤',
    };
  }
  if (mood === 'sulking') {
    // Facing the corner under a little raincloud
    return {
      xPct: slotIdx === 0 ? 9 : 88,
      bottomPx: 18,
      flipX: slotIdx === 1,
      pose: 'sulk',
      propBadge: '🌧️',
    };
  }
  if (mood === 'mad') {
    // Stomping around with angry steam puffs
    return {
      xPct: roamX,
      bottomPx: 18,
      flipX: facingLeft,
      pose: 'stomp',
      propBadge: '💢',
    };
  }
  if (mood === 'missing') {
    // Gazing out the 4-season window with rising hearts
    return {
      xPct: slotIdx === 0 ? 44 : 56,
      bottomPx: 26,
      flipX: slotIdx === 1,
      pose: 'sit',
      propBadge: '💗',
    };
  }
  if (mood === 'cozy') {
    // Lounging on the center rug with warm tea
    return {
      xPct: slotIdx === 0 ? 41 : 56,
      bottomPx: 18,
      flipX: slotIdx === 1,
      pose: 'sit',
      propBadge: '🍵',
    };
  }
  if (mood === 'stressed') {
    // Pacing back and forth quickly
    return {
      xPct: roamX,
      bottomPx: 18,
      flipX: facingLeft,
      pose: 'walk',
      propBadge: '⚡',
    };
  }
  // Happy / Excited — autonomously walking & playing around the living room!
  return {
    xPct: roamX,
    bottomPx: 18,
    flipX: facingLeft,
    pose: 'walk',
    propBadge: mood === 'excited' ? '✨' : undefined,
  };
}

export const CoupleCatScene: React.FC<Props> = ({
  partner1,
  partner2,
  mySlot,
  season,
  darkMode,
  isFocusing,
  recentNudges,
  onPetPartner,
}) => {
  const theme = darkMode ? SEASONS[season].dark : SEASONS[season].light;

  // Live autonomous roaming coordinates & walk animation frame
  const [walkFrame, setWalkFrame] = useState<0 | 1>(0);
  const [cat1Roam, setCat1Roam] = useState({ x: 38, flip: false });
  const [cat2Roam, setCat2Roam] = useState({ x: 60, flip: true });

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
        const nextX = Math.max(24, Math.min(78, prev.x + (Math.random() - 0.5) * 28));
        return { x: Math.round(nextX), flip: nextX < prev.x };
      });
    }, 2600);

    return () => {
      clearInterval(frameTimer);
      clearInterval(roamTimer);
    };
  }, []);

  const spot1 = getMoodBehavior(partner1.mood, isFocusing, 0, cat1Roam.x, cat1Roam.flip);
  const spot2 = getMoodBehavior(partner2.mood, isFocusing, 1, cat2Roam.x, cat2Roam.flip);

  const wallBg = darkMode ? '#221a2d' : '#f7edf2';
  const wainscotBg = darkMode ? '#30243d' : '#ead9e3';
  const floorBg = darkMode ? '#3e2d3b' : '#d6b8a6';
  const couchColor = darkMode ? '#7c4d73' : '#d482a7';
  const couchShade = darkMode ? '#573352' : '#b36188';
  const deskWood = darkMode ? '#6b4735' : '#b57b56';
  const rugColor = theme.accent;

  const isLampOn = isFocusing || partner1.mood === 'focused' || partner2.mood === 'focused';

  const renderLiveCat = (p: PartnerProfile, spot: CatSpot) => {
    const isPartner = p.slot !== mySlot;
    return (
      <div
        key={p.slot}
        style={{
          position: 'absolute',
          left: `${spot.xPct}%`,
          bottom: spot.bottomPx,
          transform: 'translateX(-50%)',
          transition: 'left 2.2s ease-in-out, bottom 0.6s ease',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          zIndex: 4,
        }}
      >
        {/* Mood Action Bubble (Zzz, 🌧️, 💢, 🍵, 💗, 📖) */}
        {spot.propBadge && (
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
          mood={p.mood}
          season={season}
          pose={spot.pose}
          walkFrame={walkFrame}
          isFocusing={isFocusing}
          flipX={spot.flipX}
          size={54}
          onClick={isPartner ? onPetPartner : undefined}
          title={
            isPartner
              ? p.mood === 'mad' || p.mood === 'sulking'
                ? `Click to give ${p.nickname} a peace treat 🐟!`
                : `Click to pet ${p.nickname}'s cat!`
              : `${p.nickname} (You)`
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
            background: darkMode ? 'rgba(15,10,22,0.72)' : 'rgba(255,255,255,0.82)',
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
      className="pixel-card"
      style={{
        position: 'relative',
        height: 224,
        flexShrink: 0,
        overflow: 'hidden',
        background: wallBg,
      }}
    >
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

      {/* 4-Season Living Room Window (center) with Live Seasonal Particles inside */}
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
          background: `linear-gradient(180deg, ${theme.sceneSkyTop} 0%, ${theme.sceneSkyBottom} 100%)`,
          boxShadow: 'inset 0 0 10px rgba(0,0,0,0.35)',
        }}
      >
        {/* Tiny Pixel Moon / Sun */}
        <div
          style={{
            position: 'absolute',
            top: 9,
            right: 12,
            width: 13,
            height: 13,
            borderRadius: 2,
            background: darkMode ? '#fef08a' : '#fbbf24',
          }}
        />
        <SeasonParticles season={season} darkMode={darkMode} density={18} />
        {/* Window panes crossbar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: '50%',
            width: 3,
            marginLeft: -1.5,
            background: deskWood,
            zIndex: 2,
          }}
        />
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: '50%',
            height: 3,
            marginTop: -1.5,
            background: deskWood,
            zIndex: 2,
          }}
        />
      </div>

      {/* Cozy Rug on Floor (center) */}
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

      {/* Pixel Couch (Left Side — where Sleepy/Tired cats sleep!) */}
      <svg
        width="108"
        height="56"
        viewBox="0 0 46 24"
        shapeRendering="crispEdges"
        style={{ position: 'absolute', left: 10, bottom: 26, zIndex: 2 }}
      >
        {/* Backrest */}
        <rect x="4" y="4" width="38" height="10" fill={couchColor} />
        <rect x="6" y="6" width="16" height="6" fill={couchShade} />
        <rect x="24" y="6" width="16" height="6" fill={couchShade} />
        {/* Armrests */}
        <rect x="1" y="9" width="5" height="11" fill={couchColor} />
        <rect x="40" y="9" width="5" height="11" fill={couchColor} />
        {/* Seat cushion */}
        <rect x="5" y="13" width="36" height="7" fill={couchColor} />
        <rect x="5" y="18" width="36" height="2" fill={couchShade} />
        {/* Couch legs */}
        <rect x="3" y="20" width="3" height="3" fill={deskWood} />
        <rect x="40" y="20" width="3" height="3" fill={deskWood} />
        {/* Cute throw pillow */}
        <rect x="7" y="9" width="6" height="5" fill="#fde047" />
      </svg>

      {/* Mini Study Desk & Lamp (Right Side — where Focused / Pomodoro cats sit!) */}
      <svg
        width="88"
        height="62"
        viewBox="0 0 38 27"
        shapeRendering="crispEdges"
        style={{ position: 'absolute', right: 10, bottom: 26, zIndex: 2 }}
      >
        {/* Desk Lamp */}
        <rect x="28" y="4" width="5" height="3" fill={isLampOn ? '#fde047' : '#94a3b8'} />
        <rect x="30" y="7" width="2" height="5" fill="#64748b" />
        <rect x="28" y="12" width="6" height="1" fill="#475569" />
        {isLampOn && <rect x="25" y="7" width="10" height="6" fill="rgba(254,240,138,0.22)" />}
        {/* Mini laptop/book */}
        <rect x="10" y="8" width="10" height="5" fill="#38bdf8" />
        <rect x="8" y="12" width="14" height="1" fill="#94a3b8" />
        {/* Desk tabletop & legs */}
        <rect x="2" y="13" width="34" height="3" fill={deskWood} />
        <rect x="4" y="16" width="3" height="10" fill={deskWood} />
        <rect x="31" y="16" width="3" height="10" fill={deskWood} />
      </svg>

      {/* Floating Nudge Bubbles */}
      <div
        style={{
          position: 'absolute',
          top: 8,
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

      {/* Focus Study Banner */}
      {isFocusing && (
        <div
          className="pixel-badge"
          style={{
            position: 'absolute',
            top: 6,
            left: 8,
            zIndex: 5,
          }}
        >
          📚 STUDYING
        </div>
      )}

      {/* Both Live Animated Couple Pixel Cats */}
      {renderLiveCat(partner1, spot1)}
      {renderLiveCat(partner2, spot2)}
    </div>
  );
};
