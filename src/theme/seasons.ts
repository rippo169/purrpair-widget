import { ActivityId, CatStyleId, MoodId, RoomId, SeasonId } from '../types';

export const ROOMS: Record<RoomId, { id: RoomId; label: string; emoji: string }> = {
  living: { id: 'living', label: 'Living', emoji: '🛋️' },
  kitchen: { id: 'kitchen', label: 'Kitchen', emoji: '🍳' },
  bathroom: { id: 'bathroom', label: 'Toilet', emoji: '🚽' },
  study: { id: 'study', label: 'Study', emoji: '📚' },
};

export const ACTIVITIES: Record<
  ActivityId,
  { id: ActivityId; label: string; emoji: string; room: RoomId; color: string }
> = {
  chilling: { id: 'chilling', label: 'Chilling', emoji: '🛋️', room: 'living', color: '#c4b5fd' },
  gaming: { id: 'gaming', label: 'Gaming on TV', emoji: '🎮', room: 'living', color: '#38bdf8' },
  missing: { id: 'missing', label: 'Missing You', emoji: '🫂', room: 'living', color: '#fb7185' },
  eating: { id: 'eating', label: 'Eating', emoji: '🍜', room: 'kitchen', color: '#fdba74' },
  coffee: { id: 'coffee', label: 'Coffee / Cook', emoji: '☕', room: 'kitchen', color: '#fde047' },
  toilet: { id: 'toilet', label: 'Toilet', emoji: '🚽', room: 'bathroom', color: '#93c5fd' },
  shower: { id: 'shower', label: 'Showering', emoji: '🛁', room: 'bathroom', color: '#67e8f9' },
  locked_in: { id: 'locked_in', label: 'Locked In', emoji: '📚', room: 'study', color: '#7dd3fc' },
  napping: { id: 'napping', label: 'Napping / Out', emoji: '🛏️', room: 'study', color: '#a5b4fc' },
};

export interface SeasonThemeTokens {
  bgShell: string;
  bgCard: string;
  bgCardAlt: string;
  solidBg: string;
  border: string;
  borderBright: string;
  accent: string;
  accentFg: string;
  accentSoft: string;
  accent2: string;
  text: string;
  textMuted: string;
  sceneSkyTop: string;
  sceneSkyBottom: string;
  sceneLedge: string;
  particleColors: string[];
}

export interface SeasonPalette {
  id: SeasonId;
  label: string;
  emoji: string;
  tagline: string;
  dark: SeasonThemeTokens;
  light: SeasonThemeTokens;
}

export const SEASONS: Record<SeasonId, SeasonPalette> = {
  spring: {
    id: 'spring',
    label: 'Sakura Spring',
    emoji: '🌸',
    tagline: 'Drifting sakura petals & twilight tea',
    dark: {
      bgShell: '22, 16, 30',
      bgCard: '36, 27, 48',
      bgCardAlt: '50, 38, 66',
      solidBg: '#1c1426',
      border: '#684e82',
      borderBright: '#ff9ec4',
      accent: '#ff8fb8',
      accentFg: '#1a0e18',
      accentSoft: 'rgba(255, 143, 184, 0.22)',
      accent2: '#ffd6e6',
      text: '#ffffff',
      textMuted: '#d4bfd4',
      sceneSkyTop: '#241838',
      sceneSkyBottom: '#4a2b4f',
      sceneLedge: '#3d2a42',
      particleColors: ['#ff9ec4', '#ffc7dd', '#ffe4ef', '#f472b6'],
    },
    light: {
      bgShell: '255, 245, 249',
      bgCard: '255, 255, 255',
      bgCardAlt: '255, 234, 243',
      solidBg: '#fff5f9',
      border: '#d99db7',
      borderBright: '#c9437b',
      accent: '#cc3d79',
      accentFg: '#ffffff',
      accentSoft: 'rgba(204, 61, 121, 0.14)',
      accent2: '#8a2351',
      text: '#1f121b',
      textMuted: '#5e4053',
      sceneSkyTop: '#ffd6e7',
      sceneSkyBottom: '#fff0f6',
      sceneLedge: '#c88fa7',
      particleColors: ['#ff85b3', '#ffb3d1', '#f472b6', '#ffffff'],
    },
  },
  summer: {
    id: 'summer',
    label: 'Starry Summer',
    emoji: '🌿',
    tagline: 'Fireflies, warm breeze & starry nights',
    dark: {
      bgShell: '14, 25, 32',
      bgCard: '23, 39, 48',
      bgCardAlt: '32, 54, 66',
      solidBg: '#122029',
      border: '#3e707d',
      borderBright: '#7ee8c6',
      accent: '#63e2b7',
      accentFg: '#0d221c',
      accentSoft: 'rgba(99, 226, 183, 0.22)',
      accent2: '#ffe685',
      text: '#ffffff',
      textMuted: '#b8dad7',
      sceneSkyTop: '#0f2238',
      sceneSkyBottom: '#1f4d57',
      sceneLedge: '#284540',
      particleColors: ['#ffe27a', '#fff3b0', '#7ee8c6', '#bef264'],
    },
    light: {
      bgShell: '242, 253, 249',
      bgCard: '255, 255, 255',
      bgCardAlt: '225, 247, 239',
      solidBg: '#f2fdf9',
      border: '#7ec9b0',
      borderBright: '#138262',
      accent: '#127d5e',
      accentFg: '#ffffff',
      accentSoft: 'rgba(18, 125, 94, 0.14)',
      accent2: '#8f6208',
      text: '#0f241f',
      textMuted: '#3b5c54',
      sceneSkyTop: '#b7f0dd',
      sceneSkyBottom: '#ecfdf5',
      sceneLedge: '#70b39d',
      particleColors: ['#facc15', '#34d399', '#6ee7b7', '#fde047'],
    },
  },
  autumn: {
    id: 'autumn',
    label: 'Cozy Autumn',
    emoji: '🍁',
    tagline: 'Falling maple leaves & cinnamon cocoa',
    dark: {
      bgShell: '28, 18, 16',
      bgCard: '44, 30, 25',
      bgCardAlt: '60, 41, 33',
      solidBg: '#211512',
      border: '#825744',
      borderBright: '#ffab66',
      accent: '#ff964f',
      accentFg: '#211108',
      accentSoft: 'rgba(255, 150, 79, 0.22)',
      accent2: '#ffd98c',
      text: '#ffffff',
      textMuted: '#dec3b0',
      sceneSkyTop: '#2b1714',
      sceneSkyBottom: '#592e21',
      sceneLedge: '#472c22',
      particleColors: ['#ff7b3b', '#ffab5e', '#e0533c', '#ffd166'],
    },
    light: {
      bgShell: '255, 248, 241',
      bgCard: '255, 255, 255',
      bgCardAlt: '254, 236, 219',
      solidBg: '#fff8f1',
      border: '#d9a780',
      borderBright: '#ba5014',
      accent: '#bf4f13',
      accentFg: '#ffffff',
      accentSoft: 'rgba(191, 79, 19, 0.14)',
      accent2: '#823109',
      text: '#26160e',
      textMuted: '#664736',
      sceneSkyTop: '#ffd8b5',
      sceneSkyBottom: '#fff3e6',
      sceneLedge: '#b87d5b',
      particleColors: ['#ea580c', '#f59e0b', '#dc2626', '#fb923c'],
    },
  },
  winter: {
    id: 'winter',
    label: 'Frosty Winter',
    emoji: '❄️',
    tagline: 'Gentle pixel snow & warm cozy scarves',
    dark: {
      bgShell: '15, 22, 36',
      bgCard: '25, 35, 56',
      bgCardAlt: '35, 48, 74',
      solidBg: '#121b2e',
      border: '#506b96',
      borderBright: '#9bd4ff',
      accent: '#7cc4ff',
      accentFg: '#0e1b2e',
      accentSoft: 'rgba(124, 196, 255, 0.22)',
      accent2: '#ffe0a8',
      text: '#ffffff',
      textMuted: '#bdd3ed',
      sceneSkyTop: '#10192e',
      sceneSkyBottom: '#253d63',
      sceneLedge: '#344869',
      particleColors: ['#ffffff', '#d8f0ff', '#a5d8ff', '#e0f2fe'],
    },
    light: {
      bgShell: '243, 249, 255',
      bgCard: '255, 255, 255',
      bgCardAlt: '226, 240, 255',
      solidBg: '#f3f9ff',
      border: '#8bb8de',
      borderBright: '#1d65a6',
      accent: '#1b64a6',
      accentFg: '#ffffff',
      accentSoft: 'rgba(27, 100, 166, 0.14)',
      accent2: '#9a5404',
      text: '#101e2e',
      textMuted: '#3f5a75',
      sceneSkyTop: '#c4e3ff',
      sceneSkyBottom: '#f0f8ff',
      sceneLedge: '#7ea6c9',
      particleColors: ['#ffffff', '#93c5fd', '#bae6fd', '#60a5fa'],
    },
  },
};

export const ACTIVE_MOOD_IDS: MoodId[] = [
  'happy',
  'sleepy',
  'mad',
  'sulking',
  'shy',
  'sad',
];

export const MOODS: Record<
  MoodId,
  { id: MoodId; label: string; emoji: string; color: string; lightColor: string; catExpression: string }
> = {
  happy: { id: 'happy', label: 'Happy', emoji: '✨', color: '#fde047', lightColor: '#a16207', catExpression: 'sparkle' },
  sleepy: { id: 'sleepy', label: 'Sleepy', emoji: '🌙', color: '#a5b4fc', lightColor: '#4338ca', catExpression: 'sleepy' },
  mad: { id: 'mad', label: 'Mad', emoji: '💢', color: '#fb7185', lightColor: '#be123c', catExpression: 'mad' },
  sulking: { id: 'sulking', label: 'Sulking', emoji: '🌧️', color: '#93c5fd', lightColor: '#1d4ed8', catExpression: 'sulking' },
  shy: { id: 'shy', label: 'Shy', emoji: '🥰', color: '#f9a8d4', lightColor: '#be185d', catExpression: 'shy' },
  sad: { id: 'sad', label: 'Sad', emoji: '🥺', color: '#cbd5e1', lightColor: '#475569', catExpression: 'sad' },
  // Legacy aliases kept for old saved mood logs
  cozy: { id: 'happy', label: 'Happy', emoji: '✨', color: '#fde047', lightColor: '#a16207', catExpression: 'sparkle' },
  focused: { id: 'happy', label: 'Happy', emoji: '✨', color: '#fde047', lightColor: '#a16207', catExpression: 'sparkle' },
  missing: { id: 'shy', label: 'Shy', emoji: '🥰', color: '#f9a8d4', lightColor: '#be185d', catExpression: 'shy' },
  tired: { id: 'sleepy', label: 'Sleepy', emoji: '🌙', color: '#a5b4fc', lightColor: '#4338ca', catExpression: 'sleepy' },
  stressed: { id: 'mad', label: 'Mad', emoji: '💢', color: '#fb7185', lightColor: '#be123c', catExpression: 'mad' },
  excited: { id: 'happy', label: 'Happy', emoji: '✨', color: '#fde047', lightColor: '#a16207', catExpression: 'sparkle' },
};

export const CAT_STYLES: Record<
  CatStyleId,
  {
    id: CatStyleId;
    label: string;
    body: string;
    shade: string;
    earInner: string;
    patch?: string;
    belly: string;
    collar: string;
  }
> = {
  calico: {
    id: 'calico',
    label: 'Calico',
    body: '#fff5e9',
    shade: '#e8d7c3',
    earInner: '#ffb3c6',
    patch: '#e88b4d',
    belly: '#ffffff',
    collar: '#ff7fa8',
  },
  orange: {
    id: 'orange',
    label: 'Ginger Tabby',
    body: '#f6a756',
    shade: '#d67e31',
    earInner: '#ffc4b8',
    patch: '#c96b20',
    belly: '#ffdfb8',
    collar: '#6ee7b7',
  },
  tuxedo: {
    id: 'tuxedo',
    label: 'Tuxedo',
    body: '#323442',
    shade: '#1e202b',
    earInner: '#f4a5b8',
    belly: '#f8fafc',
    collar: '#f472b6',
  },
  sakura: {
    id: 'sakura',
    label: 'Sakura Mochi',
    body: '#ffe0ec',
    shade: '#f5b8cf',
    earInner: '#ff8fb8',
    belly: '#fff5f8',
    collar: '#fbbf24',
  },
  midnight: {
    id: 'midnight',
    label: 'Midnight',
    body: '#252136',
    shade: '#161324',
    earInner: '#d896b8',
    belly: '#37304d',
    collar: '#7cc4ff',
  },
  grey: {
    id: 'grey',
    label: 'Misty Grey',
    body: '#9fa8ba',
    shade: '#798399',
    earInner: '#f5b8c8',
    patch: '#667085',
    belly: '#dde3ee',
    collar: '#fca5a5',
  },
  leon: {
    id: 'leon',
    label: 'Leon Kennedy (Chibi)',
    body: '#fbd5b5',
    shade: '#6b4423',
    earInner: '#d4a359',
    patch: '#b5833d',
    belly: '#1e293b',
    collar: '#f5e6cc',
  },
  ada: {
    id: 'ada',
    label: 'Ada Wong (Chibi)',
    body: '#fde0c8',
    shade: '#991b1b',
    earInner: '#18181b',
    patch: '#334155',
    belly: '#dc2626',
    collar: '#18181b',
  },
};
