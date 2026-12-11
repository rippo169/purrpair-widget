import { CatHatId, RoomDecorId } from '../types';

export interface RoomDecorCatalogItem {
  id: RoomDecorId;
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
  {
    id: 'fairy-lights',
    name: 'Fairy Lights',
    emoji: '✨',
    price: 30,
    description: 'Warm twinkling pixel string lights draped across the living room wall.',
  },
  {
    id: 'heart-frame',
    name: 'Pixel Wall Art',
    emoji: '🖼️',
    price: 25,
    description: 'Cute framed pixel heart painting hanging beside the window.',
  },
  {
    id: 'sakura-bonsai',
    name: 'Sakura Bonsai',
    emoji: '🪴',
    price: 35,
    description: 'Cozy potted mini bonsai tree that blooms softly in the room.',
  },
  {
    id: 'fish-bowl',
    name: 'Desk Fish Bowl',
    emoji: '🐠',
    price: 40,
    description: 'Tiny pixel fish bowl on the study desk with an animated goldfish.',
  },
  {
    id: 'cat-tree',
    name: 'Mini Cat Tree',
    emoji: '🪵',
    price: 50,
    description: 'Soft pixel scratching tower and cozy perch on the room floor.',
  },
  {
    id: 'fireplace',
    name: 'Cozy Fireplace',
    emoji: '🔥',
    price: 60,
    description: 'Warm flickering pixel hearth to keep both cats toasty.',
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
  'cozy~',
  'purr~',
  'u got this!',
  'snack time?',
  'love u ♡',
];
