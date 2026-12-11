import { CatHatId, RoomDecorId, RoomId } from '../types';

export interface RoomDecorCatalogItem {
  id: RoomDecorId;
  room: RoomId;
  name: string;
  emoji: string;
  price: number;
  description: string;
}

export interface CatHatCatalogItem {
  id: CatHatId;
  name: string;
  emoji: string;
  price: number;
  description: string;
}

export const ROOM_DECOR_CATALOG: RoomDecorCatalogItem[] = [
  // Living Room
  {
    id: 'fairy-lights',
    room: 'living',
    name: 'Fairy Lights',
    emoji: '✨',
    price: 25,
    description: 'Warm twinkling pixel string lights across the Living Room wall.',
  },
  {
    id: 'fireplace',
    room: 'living',
    name: 'Cozy Fireplace',
    emoji: '🔥',
    price: 55,
    description: 'Warm flickering pixel hearth in the Living Room.',
  },
  {
    id: 'arcade-tv',
    room: 'living',
    name: 'RGB Gaming Upgrade',
    emoji: '🕹️',
    price: 45,
    description: 'Upgrades the Living Room TV with LED backlight & dual controllers.',
  },
  // Kitchen
  {
    id: 'sakura-bonsai',
    room: 'kitchen',
    name: 'Kitchen Sakura Plant',
    emoji: '🪴',
    price: 30,
    description: 'Blooming sakura bonsai sitting on the Kitchen dining counter.',
  },
  {
    id: 'espresso-bar',
    room: 'kitchen',
    name: 'Espresso & Boba Bar',
    emoji: '🧋',
    price: 45,
    description: 'Upgrades the Kitchen counter with a cozy coffee & boba station.',
  },
  // Bathroom / Toilet
  {
    id: 'duck-bath',
    room: 'bathroom',
    name: 'Duckies & Candles',
    emoji: '🐤',
    price: 30,
    description: 'Adds floating pixel rubber duckies and warm candles in the Bathroom.',
  },
  {
    id: 'bath-mat',
    room: 'bathroom',
    name: 'Plush Bath Mat & Shelf',
    emoji: '🧼',
    price: 25,
    description: 'Adds a cozy heart bath mat and cute towel shelf to the Bathroom.',
  },
  // Study / Bedroom
  {
    id: 'fish-bowl',
    room: 'study',
    name: 'Desk Fish Bowl',
    emoji: '🐠',
    price: 35,
    description: 'Animated pixel goldfish bowl on the Study desk.',
  },
  {
    id: 'cat-tree',
    room: 'study',
    name: 'Mini Cat Tree',
    emoji: '🪵',
    price: 45,
    description: 'Cozy pixel scratching tower & perch in the Study/Bedroom.',
  },
  {
    id: 'heart-frame',
    room: 'study',
    name: 'Pixel Wall Art',
    emoji: '🖼️',
    price: 20,
    description: 'Framed pixel heart painting in the Study/Bedroom.',
  },
];

export const CAT_HAT_CATALOG: CatHatCatalogItem[] = [
  { id: 'none', name: 'No Hat', emoji: '🐾', price: 0, description: 'Natural fluffy ears.' },
  { id: 'bow', name: 'Sakura Bow', emoji: '🎀', price: 20, description: 'Sweet pink pixel ribbon.' },
  { id: 'beanie', name: 'Cozy Beanie', emoji: '🧶', price: 25, description: 'Warm knitted pom-pom beanie.' },
  { id: 'sunglasses', name: 'Heart Shades', emoji: '🕶️', price: 35, description: 'Cool pixel shades for sunny vibes.' },
  { id: 'wizard', name: 'Wizard Hat', emoji: '🧙', price: 40, description: 'Starry magical pointed hat.' },
  { id: 'crown', name: 'Royal Crown', emoji: '👑', price: 45, description: 'Golden pixel crown for royalty.' },
  { id: 'halo', name: 'Angel Halo', emoji: '😇', price: 50, description: 'Glowing golden pixel halo.' },
];

export const AUTO_SPEECH_LINES = [
  'miss u ♡',
  'hydrate!',
  'proud of u',
  'gaming time!',
  'purr~',
  'u got this!',
  'snack time?',
  'love u ♡',
];
