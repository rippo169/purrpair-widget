import React from 'react';
import { CAT_STYLES, MOODS } from '../../theme/seasons';
import { CatHatId, CatStyleId, MoodId, SeasonId } from '../../types';

export type CatPose = 'walk' | 'sleep' | 'sit' | 'study' | 'stomp' | 'sulk' | 'held' | 'hug';

interface Props {
  catStyle: CatStyleId;
  hat?: CatHatId;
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

const renderHatOverlay = (hat: CatHatId | undefined, offsetY = 0) => {
  if (!hat || hat === 'none') return null;
  if (hat === 'bow') {
    return (
      <g transform={`translate(0, ${offsetY})`}>
        <rect x="5" y="2" width="2" height="2" fill="#ff7fa8" />
        <rect x="8" y="2" width="2" height="2" fill="#ff7fa8" />
        <rect x="7" y="3" width="1" height="1" fill="#ffe4ef" />
      </g>
    );
  }
  if (hat === 'beanie') {
    return (
      <g transform={`translate(0, ${offsetY})`}>
        <rect x="6" y="0" width="3" height="2" fill="#fef08a" />
        <rect x="4" y="2" width="7" height="2" fill="#f43f5e" />
        <rect x="3" y="3" width="9" height="1" fill="#fda4af" />
      </g>
    );
  }
  if (hat === 'crown') {
    return (
      <g transform={`translate(0, ${offsetY})`}>
        <rect x="4" y="1" width="1" height="2" fill="#facc15" />
        <rect x="7" y="0" width="1" height="3" fill="#facc15" />
        <rect x="10" y="1" width="1" height="2" fill="#facc15" />
        <rect x="4" y="2" width="7" height="2" fill="#eab308" />
        <rect x="7" y="2" width="1" height="1" fill="#ef4444" />
      </g>
    );
  }
  if (hat === 'wizard') {
    return (
      <g transform={`translate(0, ${offsetY})`}>
        <rect x="7" y="0" width="2" height="1" fill="#6366f1" />
        <rect x="6" y="1" width="3" height="2" fill="#4f46e5" />
        <rect x="3" y="3" width="9" height="1" fill="#312e81" />
        <rect x="7" y="2" width="1" height="1" fill="#fde047" />
      </g>
    );
  }
  if (hat === 'halo') {
    return (
      <g transform={`translate(0, ${offsetY})`}>
        <rect x="4" y="0" width="7" height="1" fill="#fef08a" />
        <rect x="3" y="1" width="1" height="1" fill="#facc15" />
        <rect x="11" y="1" width="1" height="1" fill="#facc15" />
      </g>
    );
  }
  if (hat === 'sunglasses') {
    return (
      <g transform={`translate(0, ${offsetY})`}>
        <rect x="3" y="6" width="4" height="2" fill="#18181b" />
        <rect x="8" y="6" width="4" height="2" fill="#18181b" />
        <rect x="7" y="6" width="1" height="1" fill="#ff7fa8" />
        <rect x="4" y="6" width="1" height="1" fill="#ff9ec4" />
        <rect x="9" y="6" width="1" height="1" fill="#ff9ec4" />
      </g>
    );
  }
  return null;
};

export const PixelCat: React.FC<Props> = ({
  catStyle,
  hat = 'none',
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
  const expr = isFocusing ? 'glasses' : pose === 'hug' ? 'heart' : MOODS[mood]?.catExpression || 'sparkle';

  const animClass =
    pose === 'held' || pose === 'stomp'
      ? 'cat-stomp'
      : pose === 'sleep'
      ? 'cat-breathe'
      : pose === 'sulk'
      ? ''
      : 'cat-bob';

  // Sleeping curled loaf sprite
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
        <rect x="2" y="9" width="12" height="5" fill={c.body} />
        <rect x="3" y="8" width="10" height="6" fill={c.body} />
        {c.patch && <rect x="8" y="8" width="4" height="3" fill={c.patch} />}
        <rect x="11" y="12" width="3" height="2" fill={c.shade} />
        <rect x="3" y="6" width="2" height="2" fill={c.body} />
        <rect x="4" y="7" width="1" height="1" fill={c.earInner} />
        <rect x="7" y="6" width="2" height="2" fill={c.patch || c.body} />
        <rect x="4" y="10" width="2" height="1" fill="#1e1b2e" />
        <rect x="7" y="10" width="2" height="1" fill="#1e1b2e" />
        <rect x="3" y="11" width="1" height="1" fill="#ff9eb5" />
        <rect x="9" y="11" width="1" height="1" fill="#ff9eb5" />
        {season === 'winter' ? (
          <rect x="3" y="12" width="6" height="1" fill="#ef4444" />
        ) : (
          <rect x="4" y="12" width="5" height="1" fill={c.collar} />
        )}
        {renderHatOverlay(hat, 4)}
      </svg>
    );
  }

  // Sulking sprite (turned away, drooped ears)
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
        <rect x="2" y="5" width="2" height="2" fill={c.shade} />
        <rect x="11" y="5" width="2" height="2" fill={c.patch || c.shade} />
        <rect x="3" y="5" width="9" height="5" fill={c.body} />
        {c.patch && <rect x="8" y="5" width="4" height="3" fill={c.patch} />}
        <rect x="4" y="10" width="8" height="4" fill={c.body} />
        <rect x="5" y="11" width="6" height="3" fill={c.shade} />
        <rect x="11" y="13" width="3" height="1" fill={c.shade} />
        <rect x="4" y="8" width="2" height="1" fill="#1e1b2e" />
        <rect x="4" y="10" width="8" height="1" fill={c.collar} />
        {renderHatOverlay(hat, 2)}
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
        cursor: onClick ? 'pointer' : 'grab',
        transform: flipX ? 'scaleX(-1)' : undefined,
        filter: 'drop-shadow(0 2px 0 rgba(0,0,0,0.35))',
      }}
    >
      {title && <title>{title}</title>}

      {/* Tail */}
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
      <rect x="4" y="10" width="8" height={pose === 'held' ? 5 : 4} fill={c.body} />
      <rect x="5" y="11" width="5" height={pose === 'held' ? 4 : 3} fill={c.belly} />

      {/* Outstretched hugging arms when pose === 'hug' */}
      {pose === 'hug' && (
        <>
          <rect x="12" y="10" width="3" height="2" fill={c.body} />
          <rect x="14" y="10" width="1" height="2" fill={c.shade} />
        </>
      )}

      {/* Paws */}
      {pose === 'held' ? (
        <>
          <rect x="2" y="11" width="2" height="2" fill={c.shade} />
          <rect x="11" y="11" width="2" height="2" fill={c.shade} />
          <rect x="5" y="15" width="2" height="1" fill={c.shade} />
          <rect x="8" y="15" width="2" height="1" fill={c.shade} />
        </>
      ) : pose === 'walk' && walkFrame === 1 ? (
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

      {/* Seasonal Accessory on Ear (when no hat) */}
      {hat === 'none' && season === 'spring' && (
        <>
          <rect x="10" y="2" width="2" height="2" fill="#ff9ec4" />
          <rect x="11" y="3" width="1" height="1" fill="#fff0f6" />
        </>
      )}
      {hat === 'none' && season === 'summer' && <rect x="11" y="2" width="2" height="2" fill="#fde047" />}
      {hat === 'none' && season === 'autumn' && <rect x="10" y="2" width="2" height="2" fill="#ff7b3b" />}

      {/* Cheeks (extra rosy when Shy!) */}
      {expr === 'shy' ? (
        <>
          <rect x="3" y="8" width="2" height="1" fill="#ff6b9d" />
          <rect x="10" y="8" width="2" height="1" fill="#ff6b9d" />
        </>
      ) : (
        <>
          <rect x="3" y="8" width="1" height="1" fill={expr === 'mad' ? '#ef4444' : '#ff9eb5'} />
          <rect x="11" y="8" width="1" height="1" fill={expr === 'mad' ? '#ef4444' : '#ff9eb5'} />
        </>
      )}

      {/* Nose */}
      <rect x="7" y="8" width="1" height="1" fill="#ff8fa3" />

      {/* Eyes per distinct mood */}
      {pose === 'held' ? (
        <>
          <rect x="4" y="6" width="2" height="2" fill="#1e1b2e" />
          <rect x="4" y="6" width="1" height="1" fill="#ffffff" />
          <rect x="9" y="6" width="2" height="2" fill="#1e1b2e" />
          <rect x="9" y="6" width="1" height="1" fill="#ffffff" />
        </>
      ) : expr === 'sleepy' ? (
        <>
          <rect x="4" y="7" width="2" height="1" fill="#1e1b2e" />
          <rect x="9" y="7" width="2" height="1" fill="#1e1b2e" />
        </>
      ) : expr === 'mad' ? (
        <>
          <rect x="4" y="5" width="2" height="1" fill="#1e1b2e" />
          <rect x="6" y="6" width="1" height="1" fill="#1e1b2e" />
          <rect x="9" y="5" width="2" height="1" fill="#1e1b2e" />
          <rect x="8" y="6" width="1" height="1" fill="#1e1b2e" />
          <rect x="5" y="7" width="1" height="1" fill="#dc2626" />
          <rect x="9" y="7" width="1" height="1" fill="#dc2626" />
        </>
      ) : expr === 'shy' ? (
        <>
          {/* Cute curved happy shy eyes */}
          <rect x="4" y="6" width="2" height="1" fill="#1e1b2e" />
          <rect x="9" y="6" width="2" height="1" fill="#1e1b2e" />
          <rect x="6" y="8" width="3" height="1" fill="#ff8fa3" />
        </>
      ) : expr === 'sad' ? (
        <>
          {/* Sad eyes + blue pixel teardrop */}
          <rect x="5" y="6" width="1" height="2" fill="#1e1b2e" />
          <rect x="9" y="6" width="1" height="2" fill="#1e1b2e" />
          <rect x="4" y="8" width="1" height="2" fill="#60a5fa" />
          <rect x="10" y="8" width="1" height="2" fill="#60a5fa" />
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

      {/* Study Glasses */}
      {expr === 'glasses' && (
        <>
          <rect x="3" y="5" width="4" height="3" fill="none" stroke="#38bdf8" strokeWidth="0.9" />
          <rect x="8" y="5" width="4" height="3" fill="none" stroke="#38bdf8" strokeWidth="0.9" />
          <rect x="7" y="6" width="1" height="1" fill="#38bdf8" />
        </>
      )}

      {/* Unlockable Pixel Hat Overlay */}
      {renderHatOverlay(hat, 0)}
    </svg>
  );
};
