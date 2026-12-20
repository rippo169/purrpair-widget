import React from 'react';
import { CAT_STYLES, MOODS } from '../../theme/seasons';
import { CatHatId, CatStyleId, MoodId, SeasonId } from '../../types';

export type CatPose =
  | 'walk'
  | 'sleep'
  | 'sit'
  | 'study'
  | 'stomp'
  | 'sulk'
  | 'held'
  | 'hug'
  | 'gaming'
  | 'eating'
  | 'cooking'
  | 'toilet'
  | 'shower'
  | 'bed';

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
  size = 54,
  onClick,
  title,
}) => {
  const c = CAT_STYLES[catStyle] || CAT_STYLES.calico;
  const expr =
    isFocusing || pose === 'study'
      ? 'glasses'
      : pose === 'hug'
      ? 'heart'
      : pose === 'sleep' || pose === 'bed'
      ? 'sleepy'
      : MOODS[mood]?.catExpression || 'sparkle';

  const animClass =
    pose === 'held' || pose === 'stomp'
      ? 'cat-stomp'
      : pose === 'sleep' || pose === 'bed'
      ? 'cat-breathe'
      : pose === 'sulk' || pose === 'toilet'
      ? ''
      : 'cat-bob';

  // === CHIBI PIXEL CHARACTERS: LEON KENNEDY & ADA WONG ===
  if (catStyle === 'leon' || catStyle === 'ada') {
    const isLeon = catStyle === 'leon';
    const skin = isLeon ? '#fbd5b5' : '#fde0c8';
    const hair = isLeon ? '#d4a359' : '#18181b';
    const hairShade = isLeon ? '#b5833d' : '#334155';
    const outfit = isLeon ? '#6b4423' : '#dc2626';
    const outfitShade = isLeon ? '#4a2d15' : '#991b1b';
    const innerTop = isLeon ? '#1e293b' : '#b91c1c';
    const legs = isLeon ? '#334155' : '#18181b';

    const renderChibiEyes = () => {
      if (pose === 'held') {
        return (
          <>
            <rect x="4" y="6" width="2" height="2" fill="#1e1b2e" />
            <rect x="4" y="6" width="1" height="1" fill="#ffffff" />
            <rect x="10" y="6" width="2" height="2" fill="#1e1b2e" />
            <rect x="10" y="6" width="1" height="1" fill="#ffffff" />
          </>
        );
      }
      if (expr === 'sleepy' || pose === 'bed' || pose === 'sleep') {
        return (
          <>
            <rect x="4" y="7" width="2" height="1" fill="#1e1b2e" />
            <rect x="10" y="7" width="2" height="1" fill="#1e1b2e" />
          </>
        );
      }
      if (expr === 'mad') {
        return (
          <>
            <rect x="4" y="5" width="2" height="1" fill="#1e1b2e" />
            <rect x="6" y="6" width="1" height="1" fill="#1e1b2e" />
            <rect x="10" y="5" width="2" height="1" fill="#1e1b2e" />
            <rect x="9" y="6" width="1" height="1" fill="#1e1b2e" />
            <rect x="5" y="7" width="1" height="1" fill="#dc2626" />
            <rect x="10" y="7" width="1" height="1" fill="#dc2626" />
          </>
        );
      }
      if (expr === 'shy') {
        return (
          <>
            <rect x="4" y="6" width="2" height="1" fill="#1e1b2e" />
            <rect x="10" y="6" width="2" height="1" fill="#1e1b2e" />
            <rect x="3" y="8" width="2" height="1" fill="#ff6b9d" />
            <rect x="11" y="8" width="2" height="1" fill="#ff6b9d" />
          </>
        );
      }
      if (expr === 'sad') {
        return (
          <>
            <rect x="5" y="6" width="1" height="2" fill="#1e1b2e" />
            <rect x="10" y="6" width="1" height="2" fill="#1e1b2e" />
            <rect x="4" y="8" width="1" height="2" fill="#60a5fa" />
            <rect x="11" y="8" width="1" height="2" fill="#60a5fa" />
          </>
        );
      }
      if (expr === 'heart') {
        return (
          <>
            <rect x="4" y="6" width="2" height="2" fill="#fb7185" />
            <rect x="10" y="6" width="2" height="2" fill="#fb7185" />
          </>
        );
      }
      return (
        <>
          <rect x="5" y="6" width="1" height="2" fill={isLeon ? '#2563eb' : '#1e1b2e'} />
          <rect x="10" y="6" width="1" height="2" fill={isLeon ? '#2563eb' : '#1e1b2e'} />
          <rect x="5" y="6" width="1" height="1" fill="#ffffff" opacity="0.6" />
          <rect x="10" y="6" width="1" height="1" fill="#ffffff" opacity="0.6" />
        </>
      );
    };

    // Chibi in Bed under blanket
    if (pose === 'bed') {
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
          <rect x="1" y="6" width="6" height="5" fill="#f8fafc" />
          <rect x="2" y="4" width="6" height="6" fill={skin} />
          <rect x="2" y="3" width="6" height="3" fill={hair} />
          <rect x="2" y="5" width="2" height="3" fill={hairShade} />
          <rect x="4" y="7" width="2" height="1" fill="#1e1b2e" />
          <rect x="7" y="7" width="8" height="7" fill={isLeon ? '#3b82f6' : '#f43f5e'} />
          <rect x="7" y="7" width="8" height="2" fill="#f8fafc" />
        </svg>
      );
    }

    // Chibi Showering in Bubbles
    if (pose === 'shower') {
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
          <rect x="3" y="1" width="10" height="3" fill="#7dd3fc" />
          <rect x="2" y="3" width="12" height="1" fill="#ffffff" />
          <rect x="3" y="4" width="10" height="6" fill={skin} />
          <rect x="4" y="7" width="2" height="1" fill="#1e1b2e" />
          <rect x="10" y="7" width="2" height="1" fill="#1e1b2e" />
          <rect x="3" y="8" width="1" height="1" fill="#ff9eb5" />
          <rect x="12" y="8" width="1" height="1" fill="#ff9eb5" />
          <rect x="1" y="10" width="14" height="4" fill="#ffffff" />
          <rect x="2" y={walkFrame === 0 ? 9 : 10} width="4" height="3" fill="#e0f2fe" />
          <rect x="6" y={walkFrame === 1 ? 9 : 10} width="5" height="3" fill="#ffffff" />
          <rect x="11" y={walkFrame === 0 ? 9 : 10} width="3" height="3" fill="#e0f2fe" />
        </svg>
      );
    }

    // Standard + All Activities Chibi Leon / Ada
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

        {/* Hair Back */}
        <rect x="2" y="3" width="12" height="6" fill={hair} />
        {!isLeon && <rect x="2" y="6" width="12" height="4" fill={hair} />}

        {/* Chibi Head / Face */}
        <rect x="3" y="4" width="10" height="6" fill={skin} />

        {/* Iconic Hair Bangs: Leon's parted blonde swoop vs Ada's sleek black bob */}
        {isLeon ? (
          <>
            <rect x="3" y="2" width="10" height="2" fill={hair} />
            <rect x="3" y="4" width="4" height="2" fill={hair} />
            <rect x="8" y="4" width="5" height="2" fill={hairShade} />
            <rect x="6" y="4" width="2" height="1" fill={hair} />
          </>
        ) : (
          <>
            <rect x="3" y="2" width="10" height="2" fill={hair} />
            <rect x="3" y="4" width="6" height="2" fill={hair} />
            <rect x="9" y="4" width="4" height="1" fill={hairShade} />
            <rect x="2" y="5" width="2" height="5" fill={hair} />
            <rect x="12" y="5" width="2" height="5" fill={hair} />
          </>
        )}

        {/* Cheeks */}
        <rect x="3" y="8" width="1" height="1" fill={expr === 'mad' ? '#ef4444' : '#ff9eb5'} />
        <rect x="12" y="8" width="1" height="1" fill={expr === 'mad' ? '#ef4444' : '#ff9eb5'} />

        {/* Eyes */}
        {renderChibiEyes()}

        {/* Study Glasses */}
        {expr === 'glasses' && (
          <>
            <rect x="3" y="5" width="4" height="3" fill="none" stroke="#38bdf8" strokeWidth="0.9" />
            <rect x="9" y="5" width="4" height="3" fill="none" stroke="#38bdf8" strokeWidth="0.9" />
            <rect x="7" y="6" width="2" height="1" fill="#38bdf8" />
          </>
        )}

        {/* Outfit Body: Leon RE4 Bomber Jacket vs Ada Red Dress */}
        <rect x="4" y="10" width="8" height="4" fill={outfit} />
        <rect x="6" y="10" width="4" height="4" fill={innerTop} />
        {isLeon ? (
          <>
            {/* Fluffy cream shearling collar */}
            <rect x="4" y="10" width="2" height="1" fill="#f5e6cc" />
            <rect x="10" y="10" width="2" height="1" fill="#f5e6cc" />
            <rect x="3" y="10" width="1" height="3" fill={outfitShade} />
            <rect x="12" y="10" width="1" height="3" fill={outfitShade} />
          </>
        ) : (
          <>
            {/* Red dress trim + black tactical belt */}
            <rect x="4" y="12" width="8" height="1" fill="#18181b" />
            <rect x="7" y="12" width="2" height="1" fill="#facc15" />
            <rect x="3" y="10" width="1" height="3" fill={outfitShade} />
            <rect x="12" y="10" width="1" height="3" fill={outfitShade} />
          </>
        )}

        {/* Cooking Apron */}
        {pose === 'cooking' && (
          <>
            <rect x="5" y="11" width="6" height="3" fill="#ffffff" />
            <rect x="6" y="12" width="4" height="1" fill="#fb7185" />
          </>
        )}

        {/* Hug Arms */}
        {pose === 'hug' && (
          <>
            <rect x="12" y="10" width="3" height="2" fill={outfit} />
            <rect x="14" y="10" width="1" height="2" fill={skin} />
          </>
        )}

        {/* Gaming Controller */}
        {pose === 'gaming' && (
          <>
            <rect x="4" y="11" width="8" height="3" fill="#18181b" />
            <rect x="5" y="12" width="1" height="1" fill={walkFrame === 0 ? '#4ade80' : '#38bdf8'} />
            <rect x="10" y="12" width="1" height="1" fill={walkFrame === 1 ? '#fb7185' : '#facc15'} />
          </>
        )}

        {/* Eating Noodles */}
        {pose === 'eating' && (
          <>
            <rect x="11" y={walkFrame === 0 ? 7 : 9} width="4" height="1" fill="#b45309" />
            <rect x="12" y={walkFrame === 0 ? 8 : 10} width="2" height="3" fill="#fde047" />
            <rect x="10" y="11" width="5" height="3" fill="#fb7185" />
          </>
        )}

        {/* Cooking Pan */}
        {pose === 'cooking' && (
          <>
            <rect x="11" y="11" width="4" height="2" fill="#334155" />
            <rect x="12" y={walkFrame === 0 ? 10 : 9} width="2" height="1" fill="#facc15" />
          </>
        )}

        {/* Toilet Mini Phone */}
        {pose === 'toilet' && (
          <>
            <rect x="5" y="11" width="4" height="3" fill="#334155" />
            <rect x="6" y="11" width="2" height="2" fill={walkFrame === 0 ? '#7dd3fc' : '#bae6fd'} />
            <rect x="13" y={walkFrame === 0 ? 5 : 6} width="1" height="2" fill="#60a5fa" />
          </>
        )}

        {/* Legs & Boots */}
        {pose === 'walk' && walkFrame === 1 ? (
          <>
            <rect x="4" y="14" width="2" height="2" fill={legs} />
            <rect x="10" y="14" width="2" height="2" fill={legs} />
          </>
        ) : (
          <>
            <rect x="5" y="14" width="2" height="2" fill={legs} />
            <rect x="9" y="14" width="2" height="2" fill={legs} />
          </>
        )}

        {/* Unlockable Hat Overlay */}
        {renderHatOverlay(hat, 0)}
      </svg>
    );
  }

  // 1. Tucked under the bed blanket (Napping / Bed)
  if (pose === 'bed') {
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
        {/* White Pillow */}
        <rect x="1" y="6" width="6" height="5" fill="#f8fafc" />
        {/* Head resting on pillow */}
        <rect x="2" y="5" width="7" height="5" fill={c.body} />
        <rect x="2" y="4" width="2" height="2" fill={c.body} />
        <rect x="6" y="4" width="2" height="2" fill={c.patch || c.body} />
        {/* Closed sleeping eyes */}
        <rect x="3" y="7" width="2" height="1" fill="#1e1b2e" />
        <rect x="6" y="7" width="2" height="1" fill="#1e1b2e" />
        <rect x="2" y="8" width="1" height="1" fill="#ff9eb5" />
        {/* Cozy tucked blanket over body */}
        <rect x="7" y="7" width="8" height="7" fill="#f472b6" />
        <rect x="7" y="7" width="8" height="2" fill="#fbcfe8" />
        <rect x="9" y="10" width="6" height="1" fill="#db2777" />
        {/* Tiny paws peeking over blanket edge */}
        <rect x="7" y="9" width="2" height="1" fill={c.body} />
      </svg>
    );
  }

  // 2. Submerged in Bubbly Bathtub with Shower Cap (Showering)
  if (pose === 'shower') {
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
        {/* Cute Pastel Shower Cap */}
        <rect x="3" y="2" width="9" height="3" fill="#7dd3fc" />
        <rect x="4" y="1" width="7" height="2" fill="#bae6fd" />
        <rect x="2" y="4" width="11" height="1" fill="#ffffff" />
        {/* Cat Head */}
        <rect x="3" y="5" width="9" height="5" fill={c.body} />
        {c.patch && <rect x="9" y="5" width="3" height="2" fill={c.patch} />}
        {/* Happy relaxed eyes */}
        <rect x="4" y="7" width="2" height="1" fill="#1e1b2e" />
        <rect x="9" y="7" width="2" height="1" fill="#1e1b2e" />
        <rect x="3" y="8" width="1" height="1" fill="#ff9eb5" />
        <rect x="11" y="8" width="1" height="1" fill="#ff9eb5" />
        <rect x="7" y="8" width="1" height="1" fill="#ff8fa3" />
        {/* Fluffy Animated Soap Bubbles covering shoulders/chest */}
        <rect x="1" y="10" width="14" height="4" fill="#ffffff" />
        <rect x="2" y={walkFrame === 0 ? 9 : 10} width="4" height="3" fill="#e0f2fe" />
        <rect x="6" y={walkFrame === 1 ? 9 : 10} width="5" height="3" fill="#ffffff" />
        <rect x="11" y={walkFrame === 0 ? 9 : 10} width="3" height="3" fill="#e0f2fe" />
        {/* Floating soap bubbles */}
        <rect x={walkFrame === 0 ? 1 : 2} y="3" width="2" height="2" fill="#bae6fd" />
        <rect x={walkFrame === 1 ? 13 : 12} y="6" width="2" height="2" fill="#ffffff" />
      </svg>
    );
  }

  // 3. Sleeping curled loaf sprite (on the couch!)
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
          cursor: onClick ? 'pointer' : 'grab',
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

  // 4. Sulking sprite (turned away, drooped ears)
  if (pose === 'sulk') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 16 16"
        shapeRendering="crispEdges"
        onClick={onClick}
        style={{
          cursor: onClick ? 'pointer' : 'grab',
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

      {/* Cooking Chef Apron */}
      {pose === 'cooking' && (
        <>
          <rect x="5" y="11" width="6" height="3" fill="#ffffff" />
          <rect x="6" y="12" width="4" height="1" fill="#fb7185" />
        </>
      )}

      {/* Paws / Activity Props */}
      {pose === 'hug' && (
        <>
          <rect x="12" y="10" width="3" height="2" fill={c.body} />
          <rect x="14" y="10" width="1" height="2" fill={c.shade} />
        </>
      )}

      {/* GAMING: Holding Pixel Controller with Animated Button Tapping */}
      {pose === 'gaming' && (
        <>
          <rect x="4" y="11" width="7" height="3" fill="#18181b" />
          <rect x="5" y="12" width="1" height="1" fill={walkFrame === 0 ? '#4ade80' : '#38bdf8'} />
          <rect x="9" y="12" width="1" height="1" fill={walkFrame === 1 ? '#fb7185' : '#facc15'} />
          <rect x={walkFrame === 0 ? 4 : 5} y="10" width="2" height="1" fill={c.body} />
          <rect x={walkFrame === 1 ? 9 : 8} y="10" width="2" height="1" fill={c.body} />
        </>
      )}

      {/* EATING: Chopsticks lifting noodles + chomping mouth */}
      {pose === 'eating' && (
        <>
          <rect x="11" y={walkFrame === 0 ? 7 : 9} width="4" height="1" fill="#b45309" />
          <rect x="12" y={walkFrame === 0 ? 8 : 10} width="2" height="3" fill="#fde047" />
          <rect x="10" y="11" width="5" height="3" fill="#fb7185" />
          <rect x="11" y="10" width="3" height="1" fill="#fef08a" />
          {/* Chomping mouth */}
          {walkFrame === 0 && <rect x="7" y="9" width="2" height="1" fill="#be123c" />}
        </>
      )}

      {/* COOKING: Holding sizzling pan / steaming coffee mug */}
      {pose === 'cooking' && (
        <>
          <rect x="11" y="11" width="4" height="2" fill="#334155" />
          <rect x="12" y={walkFrame === 0 ? 10 : 9} width="2" height="1" fill="#facc15" />
          <rect x="12" y={walkFrame === 0 ? 7 : 6} width="1" height="2" fill="rgba(255,255,255,0.75)" />
        </>
      )}

      {/* TOILET: Holding glowing mini phone while sitting on toilet */}
      {pose === 'toilet' && (
        <>
          <rect x="5" y="11" width="4" height="3" fill="#334155" />
          <rect x="6" y="11" width="2" height="2" fill={walkFrame === 0 ? '#7dd3fc' : '#bae6fd'} />
          {/* Tiny concentration sweat drop */}
          <rect x="12" y={walkFrame === 0 ? 5 : 6} width="1" height="2" fill="#60a5fa" />
        </>
      )}

      {/* STUDY / LOCKED IN: Rapidly typing paws on laptop */}
      {pose === 'study' && (
        <>
          <rect x={walkFrame === 0 ? 11 : 12} y="11" width="2" height="1" fill={c.body} />
          <rect x={walkFrame === 1 ? 11 : 12} y="12" width="2" height="1" fill={c.shade} />
        </>
      )}

      {/* Feet / Walking Paws */}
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

      {/* Cheeks */}
      {expr === 'shy' || pose === 'toilet' ? (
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

      {/* Eyes */}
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
          <rect x="4" y="6" width="2" height="1" fill="#1e1b2e" />
          <rect x="9" y="6" width="2" height="1" fill="#1e1b2e" />
          <rect x="6" y="8" width="3" height="1" fill="#ff8fa3" />
        </>
      ) : expr === 'sad' ? (
        <>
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
