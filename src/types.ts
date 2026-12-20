export type PartnerSlot = 'partner_1' | 'partner_2';

export type SeasonId = 'spring' | 'summer' | 'autumn' | 'winter';

export type CatStyleId =
  | 'calico'
  | 'orange'
  | 'tuxedo'
  | 'sakura'
  | 'midnight'
  | 'grey'
  | 'leon'
  | 'ada';

export type CatHatId = 'none' | 'bow' | 'beanie' | 'sunglasses' | 'wizard' | 'crown' | 'halo';

export type RoomDecorId =
  | 'fairy-lights'
  | 'heart-frame'
  | 'sakura-bonsai'
  | 'fish-bowl'
  | 'cat-tree'
  | 'fireplace'
  | 'arcade-tv'
  | 'espresso-bar'
  | 'duck-bath'
  | 'bath-mat';

export type SkyMode = 'auto' | 'sunrise' | 'day' | 'sunset' | 'night';

export type RoomId = 'living' | 'kitchen' | 'bathroom' | 'study';

export type ActivityId =
  | 'chilling'
  | 'gaming'
  | 'missing'
  | 'eating'
  | 'coffee'
  | 'toilet'
  | 'shower'
  | 'locked_in'
  | 'napping';

export type MoodId =
  | 'happy'
  | 'sleepy'
  | 'mad'
  | 'sulking'
  | 'shy'
  | 'sad'
  // Legacy mood aliases kept for backward compatibility
  | 'cozy'
  | 'focused'
  | 'missing'
  | 'tired'
  | 'stressed'
  | 'excited';

export type NudgeType = 'heart' | 'hug' | 'pet' | 'coffee' | 'treat';

export interface NotificationItem {
  id: string;
  tab: ActiveTab;
  icon: string;
  text: string;
  createdAt: string;
  read: boolean;
}

export interface PartnerProfile {
  slot: PartnerSlot;
  nickname: string;
  catStyle: CatStyleId;
  catHat?: CatHatId;
  speechBubble?: string;
  mood: MoodId;
  moodStatus: string;
  moodUpdatedAt: string;
  activity?: ActivityId;
  activityUpdatedAt?: string;
  hugExpiresAt?: string;
  dndEnabled: boolean;
  lastSeenAt: string;
  isOnline?: boolean;
}

export interface MoodLogEntry {
  id: string;
  partnerSlot: PartnerSlot;
  mood: MoodId;
  status: string;
  createdAt: string;
}

export interface CoupleNote {
  id: string;
  authorSlot: PartnerSlot;
  noteType: 'text' | 'doodle';
  content: string; // text or PNG data URL for doodle
  colorTheme: 'sakura' | 'butter' | 'mint' | 'lavender' | 'peach';
  isPinned: boolean;
  createdAt: string;
}

export interface DailyQuestionEntry {
  date: string; // YYYY-MM-DD
  category: 'Fun' | 'Deep' | 'Memories' | 'Future' | 'Custom';
  promptText: string;
  partner1Answer: string;
  partner2Answer: string;
  updatedAt: string;
}

export type DateStage = 'idea' | 'planned' | 'memory';

export interface DatePlanItem {
  id: string;
  title: string;
  vibeTag: 'Cozy' | 'Foodie' | 'Adventure' | 'Movie' | 'Trip' | 'Other';
  stage: DateStage;
  scheduledDate?: string; // YYYY-MM-DD
  scheduledTime?: string; // HH:mm
  location?: string;
  notes?: string;
  rating?: number; // 1-5 for completed memories
  createdBy: PartnerSlot;
  createdAt: string;
}

export type TaskStatus = 'todo' | 'doing' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';
export type TaskOwner = PartnerSlot | 'shared';
export type TaskCategory = 'Study' | 'Work' | 'Personal' | 'Couple' | 'Health';

export interface SubCheckItem {
  id: string;
  text: string;
  done: boolean;
}

export interface ScheduleTask {
  id: string;
  ownerSlot: TaskOwner;
  isPrivate: boolean;
  taskDate: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  endTime?: string; // HH:mm
  title: string;
  status: TaskStatus;
  categoryTag: TaskCategory;
  priority: TaskPriority;
  notes?: string;
  subChecklist: SubCheckItem[];
  recurrence: 'none' | 'daily';
  createdAt: string;
}

export type AlarmTarget = 'self' | 'both' | 'partner';
export type ChimePreset = 'sakura-bell' | 'cozy-musicbox' | 'pixel-dawn' | 'gentle-lofi';

export interface AlarmItem {
  id: string;
  title: string;
  time: string; // HH:mm
  daysOfWeek: number[]; // 0-6 (Sun-Sat); empty = one-time today
  enabled: boolean;
  target: AlarmTarget;
  createdBy: PartnerSlot;
  soundType: 'preset' | 'local';
  presetId: ChimePreset;
  localFilePath?: string;
  localFileName?: string;
  volume: number; // 0 to 1
  snoozedUntil?: string; // ISO timestamp
  lastTriggeredKey?: string; // YYYY-MM-DD-HH:mm
}

export interface FocusSessionState {
  isRunning: boolean;
  mode: 'focus' | 'break';
  durationMinutes: number;
  endsAt: string | null; // ISO timestamp
  startedBy: PartnerSlot | null;
  linkedTaskTitle?: string;
  isCoupleSync: boolean;
}

export interface MilestoneItem {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  recurringYearly: boolean;
}

export interface NudgeEvent {
  id: string;
  fromSlot: PartnerSlot;
  type: NudgeType;
  createdAt: string;
}

export interface SupabaseCredentials {
  supabaseUrl: string;
  supabaseAnonKey: string;
  roomCode: string;
  githubToken?: string;
}

export type ActiveTab =
  | 'bento'
  | 'schedule'
  | 'notes'
  | 'question'
  | 'dates'
  | 'alarms'
  | 'moods'
  | 'shop'
  | 'settings';

export type WindowViewMode = 'mini' | 'compact' | 'expanded';

export interface PurrPairAPI {
  isElectron: boolean;
  getAlwaysOnTop: () => Promise<boolean>;
  setAlwaysOnTop: (pinned: boolean) => Promise<boolean>;
  setViewMode: (mode: WindowViewMode) => Promise<WindowViewMode>;
  getViewMode: () => Promise<WindowViewMode>;
  cycleMonitor: () => Promise<string>;
  getMonitorLabel: () => Promise<string>;
  hideToTray: () => Promise<void>;
  getAutoStart: () => Promise<boolean>;
  setAutoStart: (enabled: boolean) => Promise<boolean>;
  getAppVersion: () => Promise<string>;
  checkForUpdates: () => Promise<{ status: string; message?: string }>;
  installUpdateNow: () => Promise<void>;
  onUpdaterStatus: (cb: (payload: { status: string; message?: string }) => void) => () => void;
  pickAudioFile: () => Promise<{ path: string; name: string; url: string } | null>;
  getAudioUrl: (filePath: string) => Promise<string>;
  readLocalState: () => Promise<string | null>;
  writeLocalState: (json: string) => Promise<boolean>;
  readBundledConfig: () => Promise<Partial<SupabaseCredentials> | null>;
  writeBundledConfig: (cfg: Partial<SupabaseCredentials>) => Promise<boolean>;
  showAlarmToast: (payload: {
    alarmId: string;
    title: string;
    subtitle: string;
    fromPartner?: string;
  }) => Promise<void>;
  closeAlarmToast: () => Promise<void>;
  sendAlarmAction: (action: 'dismiss' | 'snooze-5' | 'snooze-10', alarmId: string) => Promise<void>;
  onAlarmToastData: (
    cb: (payload: { alarmId: string; title: string; subtitle: string; fromPartner?: string }) => void
  ) => () => void;
  onAlarmAction: (
    cb: (data: { action: 'dismiss' | 'snooze-5' | 'snooze-10'; alarmId: string }) => void
  ) => () => void;
  onTrayTogglePin: (cb: (pinned: boolean) => void) => () => void;
  onTrayToggleDnd: (cb: () => void) => () => void;
  onViewModeChanged: (cb: (mode: WindowViewMode) => void) => () => void;
}

declare global {
  interface Window {
    purrpairAPI?: PurrPairAPI;
  }
}
