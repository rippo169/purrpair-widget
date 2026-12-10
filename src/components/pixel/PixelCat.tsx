import React from 'react';
import { CAT_STYLES, MOODS } from '../../theme/seasons';
import { CatStyleId, MoodId, SeasonId } from '../../types';

export type CatPose = 'walk' | 'sleep' | 'sit' | 'study' | 'stomp' | 'sulk';

interface Props {
  catStyle: CatStyleId;
  mood: MoodId;
  season: SeasonId;
  pose?: CatPose;
  walkFrame?: 0 | 1;
  isFocusing?: boolean;
  flipX?: boolean;
  size?: number;
  onClick?: () => void;
  title?: string;
}

export const PixelCat: React.FC<Props> = ({
  catStyle,
  mood,
  season,
  pose = 'sit',
  walkFrame = 0,
  isFocusing = false,
  flipX = false,
  size = 52,
  onClick,
  title,
}) => {
  const c = CAT_STYLES[catStyle] || CAT_STYLES.calico;
  const expr = isFocusing ? 'glasses' : MOODS[mood]?.catExpression || 'happy';

  const animClass =
    pose === 'stomp'
      ? 'cat-stomp'
      : pose === 'sleep'
      ? 'cat-breathe'
      : pose === 'sulk'
      ? ''
      : 'cat-bob';

  // Sleeping curled loaf sprite (on the couch!)
  if (pose === 'sleep') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        onClick={onClick}
        className={animClass}
        style={{
          cursor: onClick ? 'pointer' : 'default',
          transform: flipX ? 'scaleX(-1)' : undefined,
          filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.35))',
        }}
      >
        {title && <title>{title}</title>}
        {/* Curled sleeping body */}
        <rect x="2" y="9" width="12" height="5" fill={c.body} />
        <rect x="3" y="8" width="10" height="6" fill={c.body} />
        {c.patch && <rect x="8" y="8" width="4" height="3" fill={c.patch} />}
        {/* Tucked tail */}
        <rect x="11" y="12" width="3" height="2" fill={c.shade} />
        {/* Ears */}
        <rect x="3" y="6" width="2" height="2" fill={c.body} />
        <rect x="4" y="7" width="1" height="1" fill={c.earInner} />
        <rect x="7" y="6" width="2" height="2" fill={c.patch || c.body} />
        {/* Closed peaceful eyes */}
        <rect x="4" y="10" width="2" height="1" fill="#1e1b2e" />
        <rect x="7" y="10" width="2" height="1" fill="#1e1b2e" />
        {/* Blush */}
        <rect x="3" y="11" width="1" height="1" fill="#ff9eb5" />
        <rect x="9" y="11" width="1" height="1" fill="#ff9eb5" />
        {/* Collar/Scarf */}
        {season === 'winter' ? (
          <rect x="3" y="12" width="6" height="1" fill="#ef4444" />
        ) : (
          <rect x="4" y="12" width="5" height="1" fill={c.collar} />
        )}
      </svg>
    );
  }

  // Sulking sprite (turned slightly away, drooped ears)
  if (pose === 'sulk') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        onClick={onClick}
        style={{
          cursor: onClick ? 'pointer' : 'default',
          transform: flipX ? 'scaleX(-1)' : undefined,
          filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.35))',
        }}
      >
        {title && <title>{title}</title>}
        {/* Drooped ears */}
        <rect x="2" y="5" width="2" height="2" fill={c.shade} />
        <rect x="11" y="5" width="2" height="2" fill={c.patch || c.shade} />
        {/* Back/side of hunched head */}
        <rect x="3" y="5" width="9" height="5" fill={c.body} />
        {c.patch && <rect x="8" y="5" width="4" height="3" fill={c.patch} />}
        {/* Hunched body */}
        <rect x="4" y="10" width="8" height="4" fill={c.body} />
        <rect x="5" y="11" width="6" height="3" fill={c.shade} />
        {/* Curled tail hugging floor */}
        <rect x="11" y="13" width="3" height="1" fill={c.shade} />
        {/* Little side-glancing pout eye */}
        <rect x="4" y="8" width="2" height="1" fill="#1e1b2e" />
        {/* Collar */}
        <rect x="4" y="10" width="8" height="1" fill={c.collar} />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      shapeRendering="crispEdges"
      onClick={onClick}
      className={animClass}
      style={{
        cursor: onClick ? 'pointer' : 'default',
        transform: flipX ? 'scaleX(-1)' : undefined,
        filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.35))',
      }}
    >
      {title && <title>{title}</title>}

      {/* Tail — spiky puffed up when mad, wagging when walking */}
      {expr === 'mad' ? (
        <>
          <rect x="12" y="9" width="2" height="3" fill={c.shade} />
          <rect x="13" y="6" width="2" height="4" fill={c.body} />
          <rect x="14" y="5" width="1" height="2" fill={c.patch || c.body} />
        </>
      ) : (
        <>
          <rect x="12" y={walkFrame === 1 ? '9' : '10'} width="2" height="2" fill={c.shade} />
          <rect x="13" y={walkFrame === 1 ? '7' : '8'} width="2" height="2" fill={c.body} />
          <rect x="14" y={walkFrame === 1 ? '6' : '7'} width="1" height="1" fill={c.patch || c.body} />
        </>
      )}

      {/* Ears */}
      <rect x="3" y="2" width="2" height="3" fill={c.body} />
      <rect x="4" y="3" width="1" height="2" fill={c.earInner} />
      <rect x="10" y="2" width="2" height="3" fill={c.patch || c.body} />
      <rect x="10" y="3" width="1" height="2" fill={c.earInner} />

      {/* Head */}
      <rect x="3" y="4" width="9" height="6" fill={c.body} />
      <rect x="2" y="5" width="11" height="4" fill={c.body} />
      {c.patch && <rect x="9" y="4" width="3" height="3" fill={c.patch} />}

      {/* Body */}
      <rect x="4" y="10" width="8" height="4" fill={c.body} />
      <rect x="5" y="11" width="5" height="3" fill={c.belly} />

      {/* Animated Walking Paws */}
      {pose === 'walk' && walkFrame === 1 ? (
        <>
          <rect x="3" y="14" width="2" height="1" fill={c.shade} />
          <rect x="10" y="14" width="2" height="1" fill={c.shade} />
        </>
      ) : (
        <>
          <rect x="4" y="14" width="2" height="1" fill={c.shade} />
          <rect x="9" y="14" width="2" height="1" fill={c.shade} />
        </>
      )}

      {/* Collar or Winter Scarf */}
      {season === 'winter' ? (
        <>
          <rect x="3" y="10" width="9" height="1" fill="#ef4444" />
          <rect x="5" y="10" width="2" height="1" fill="#fef08a" />
          <rect x="9" y="11" width="2" height="2" fill="#ef4444" />
        </>
      ) : (
        <>
          <rect x="4" y="10" width="7" height="1" fill={c.collar} />
          <rect x="7" y="10" width="1" height="1" fill="#fde047" />
        </>
      )}

      {/* Seasonal Accessory on Ear */}
      {season === 'spring' && (
        <>
          <rect x="10" y="2" width="2" height="2" fill="#ff9ec4" />
          <rect x="11" y="3" width="1" height="1" fill="#fff0f6" />
        </>
      )}
      {season === 'summer' && <rect x="11" y="2" width="2" height="2" fill="#fde047" />}
      {season === 'autumn' && <rect x="10" y="2" width="2" height="2" fill="#ff7b3b" />}

      {/* Cheeks */}
      <rect x="3" y="8" width="1" height="1" fill={expr === 'mad' ? '#ef4444' : '#ff9eb5'} />
      <rect x="11" y="8" width="1" height="1" fill={expr === 'mad' ? '#ef4444' : '#ff9eb5'} />

      {/* Nose / Mouth */}
      <rect x="7" y="8" width="1" height="1" fill="#ff8fa3" />

      {/* Eyes based on mood / focus */}
      {expr === 'sleepy' ? (
        <>
          <rect x="4" y="7" width="2" height="1" fill="#1e1b2e" />
          <rect x="9" y="7" width="2" height="1" fill="#1e1b2e" />
        </>
      ) : expr === 'mad' ? (
        <>
          {/* Furrowed angry brows */}
          <rect x="4" y="5" width="2" height="1" fill="#1e1b2e" />
          <rect x="6" y="6" width="1" height="1" fill="#1e1b2e" />
          <rect x="9" y="5" width="2" height="1" fill="#1e1b2e" />
          <rect x="8" y="6" width="1" height="1" fill="#1e1b2e" />
          <rect x="5" y="7" width="1" height="1" fill="#dc2626" />
          <rect x="9" y="7" width="1" height="1" fill="#dc2626" />
        </>
      ) : expr === 'heart' ? (
        <>
          <rect x="4" y="6" width="2" height="2" fill="#fb7185" />
          <rect x="9" y="6" width="2" height="2" fill="#fb7185" />
        </>
      ) : expr === 'sparkle' ? (
        <>
          <rect x="4" y="6" width="2" height="2" fill="#1e1b2e" />
          <rect x="4" y="6" width="1" height="1" fill="#ffffff" />
          <rect x="9" y="6" width="2" height="2" fill="#1e1b2e" />
          <rect x="9" y="6" width="1" height="1" fill="#ffffff" />
        </>
      ) : (
        <>
          <rect x="5" y="6" width="1" height="2" fill="#1e1b2e" />
          <rect x="9" y="6" width="1" height="2" fill="#1e1b2e" />
        </>
      )}

      {/* Study Glasses when Focused or Pomodoro active */}
      {expr === 'glasses' && (
        <>
          <rect x="3" y="5" width="4" height="3" fill="none" stroke="#38bdf8" strokeWidth="0.9" />
          <rect x="8" y="5" width="4" height="3" fill="none" stroke="#38bdf8" strokeWidth="0.9" />
          <rect x="7" y="6" width="1" height="1" fill="#38bdf8" />
        </>
      )}
    </svg>
  );
};
