import { create } from 'zustand';
import { getDailyPromptForDate } from '../data/promptsDeck';
import { ACTIVITIES } from '../theme/seasons';
import {
  ActiveTab,
  ActivityId,
  AlarmItem,
  CatHatId,
  CatStyleId,
  CoupleNote,
  DailyQuestionEntry,
  DatePlanItem,
  DateStage,
  FocusSessionState,
  MilestoneItem,
  MoodId,
  MoodLogEntry,
  NotificationItem,
  NudgeEvent,
  NudgeType,
  PartnerProfile,
  PartnerSlot,
  RoomDecorId,
  RoomId,
  ScheduleTask,
  SeasonId,
  SkyMode,
  SupabaseCredentials,
  TaskCategory,
  TaskOwner,
  TaskPriority,
  TaskStatus,
  WindowViewMode,
} from '../types';

export function getTodayStr(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function uid(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export interface SharedSyncPayload {
  anniversaryDate: string;
  milestones: MilestoneItem[];
  sharedSeason: SeasonId;
  syncSeasonEnabled: boolean;
  partners: Record<PartnerSlot, PartnerProfile>;
  moodLogs: MoodLogEntry[];
  notes: CoupleNote[];
  dailyQuestions: Record<string, DailyQuestionEntry>;
  datePlans: DatePlanItem[];
  sharedTasks: ScheduleTask[]; // non-private tasks synced across laptops
  sharedAlarms: AlarmItem[];   // 'both' or 'partner' alarms
  focusSession: FocusSessionState;
  unlockedDecor?: RoomDecorId[];
  placedDecor?: RoomDecorId[];
  updatedAt: string;
}

export interface WidgetStore {
  // Local device prefs
  hydrated: boolean;
  onboarded: boolean;
  mySlot: PartnerSlot;
  activeTab: ActiveTab;
  viewMode: WindowViewMode;
  isAlwaysOnTop: boolean;
  personalSeason: SeasonId;
  activeRoom: RoomId;
  skyMode: SkyMode;
  darkMode: boolean;
  opacity: number;
  pawCoins: number;
  ownedHats: CatHatId[];
  supabaseCreds: SupabaseCredentials;
  syncStatus: 'local' | 'connecting' | 'connected' | 'error';
  syncError: string | null;

  // Shared couple state
  anniversaryDate: string;
  milestones: MilestoneItem[];
  sharedSeason: SeasonId;
  syncSeasonEnabled: boolean;
  partners: Record<PartnerSlot, PartnerProfile>;
  moodLogs: MoodLogEntry[];
  notes: CoupleNote[];
  dailyQuestions: Record<string, DailyQuestionEntry>;
  datePlans: DatePlanItem[];
  tasks: ScheduleTask[];
  alarms: AlarmItem[];
  focusSession: FocusSessionState;
  unlockedDecor: RoomDecorId[];
  placedDecor: RoomDecorId[];
  recentNudges: NudgeEvent[];
  notifications: NotificationItem[];
  latestToast: NotificationItem | null;
  ringingAlarmId: string | null;

  // Sync callback hook registered by supabaseSync
  _onSharedMutate?: () => void;
  setOnSharedMutate: (fn: () => void) => void;

  // Initialization
  hydrate: () => Promise<void>;
  persistLocal: () => void;

  // Onboarding & Settings
  completeOnboarding: (opts: {
    mySlot: PartnerSlot;
    myNickname: string;
    partnerNickname: string;
    myCatStyle: CatStyleId;
    partnerCatStyle: CatStyleId;
    anniversaryDate: string;
    roomCode?: string;
  }) => void;
  setActiveTab: (tab: ActiveTab) => void;
  setViewMode: (mode: WindowViewMode) => void;
  setAlwaysOnTop: (pinned: boolean) => void;
  setSeason: (season: SeasonId) => void;
  setActiveRoom: (room: RoomId) => void;
  setSkyMode: (mode: SkyMode) => void;
  setSyncSeasonEnabled: (enabled: boolean) => void;
  setDarkMode: (dark: boolean) => void;
  setOpacity: (opacity: number) => void;
  earnCoins: (amount: number) => void;
  buyHat: (hatId: CatHatId, price: number) => boolean;
  equipHat: (hatId: CatHatId) => void;
  setSpeechBubble: (text: string) => void;
  buyDecor: (decorId: RoomDecorId, price: number) => boolean;
  togglePlacedDecor: (decorId: RoomDecorId) => void;
  updateMyProfile: (patch: Partial<PartnerProfile>) => void;
  toggleDnd: () => void;
  setAnniversaryDate: (date: string) => void;
  addMilestone: (title: string, date: string, recurringYearly: boolean) => void;
  deleteMilestone: (id: string) => void;
  setSupabaseCreds: (creds: SupabaseCredentials) => void;
  setSyncStatus: (status: 'local' | 'connecting' | 'connected' | 'error', err?: string | null) => void;
  setOnlineSlots: (onlineSlots: PartnerSlot[]) => void;

  // Moods, Activities & Nudges
  setMyMood: (mood: MoodId, status: string) => void;
  setMyActivity: (activity: ActivityId) => void;
  pushNudge: (type: NudgeType, fromSlot?: PartnerSlot) => void;
  addNotification: (tab: ActiveTab, icon: string, text: string) => void;
  markTabRead: (tab: ActiveTab) => void;
  markAllNotificationsRead: () => void;
  dismissToast: () => void;

  // Notes & Doodles
  addNote: (note: {
    noteType: 'text' | 'doodle';
    content: string;
    colorTheme: CoupleNote['colorTheme'];
  }) => void;
  togglePinNote: (id: string) => void;
  deleteNote: (id: string) => void;

  // Daily Bonding Question
  ensureTodayQuestion: () => DailyQuestionEntry;
  submitDailyAnswer: (date: string, answer: string) => void;
  setCustomDailyPrompt: (date: string, promptText: string) => void;

  // Date Plans
  addDatePlan: (item: {
    title: string;
    vibeTag: DatePlanItem['vibeTag'];
    stage: DateStage;
    scheduledDate?: string;
    scheduledTime?: string;
    location?: string;
    notes?: string;
  }) => void;
  updateDatePlan: (id: string, patch: Partial<DatePlanItem>) => void;
  deleteDatePlan: (id: string) => void;

  // Notion-Style Daily Schedule
  addTask: (task: {
    title: string;
    ownerSlot: TaskOwner;
    isPrivate: boolean;
    taskDate: string;
    startTime?: string;
    endTime?: string;
    categoryTag: TaskCategory;
    priority: TaskPriority;
    notes?: string;
    recurrence: 'none' | 'daily';
  }) => void;
  updateTask: (id: string, patch: Partial<ScheduleTask>) => void;
  cycleTaskStatus: (id: string) => void;
  deleteTask: (id: string) => void;
  toggleSubCheck: (taskId: string, subId: string) => void;
  addSubCheck: (taskId: string, text: string) => void;
  rolloverUnfinishedTasks: () => number;

  // Alarms
  addAlarm: (alarm: Omit<AlarmItem, 'id' | 'createdBy'>) => void;
  updateAlarm: (id: string, patch: Partial<AlarmItem>) => void;
  deleteAlarm: (id: string) => void;
  setRingingAlarm: (alarmId: string | null) => void;

  // Focus / Pomodoro
  startFocus: (durationMinutes: number, mode: 'focus' | 'break', isCoupleSync: boolean, linkedTaskTitle?: string) => void;
  stopFocus: () => void;

  // Remote Merge
  getSharedSnapshot: () => SharedSyncPayload;
  applyRemoteSnapshot: (remote: SharedSyncPayload) => void;
}

const today = getTodayStr();
const defaultPrompt = getDailyPromptForDate(today);

const initialPartners: Record<PartnerSlot, PartnerProfile> = {
  partner_1: {
    slot: 'partner_1',
    nickname: 'Me',
    catStyle: 'calico',
    mood: 'happy',
    moodStatus: 'Having a good day!',
    moodUpdatedAt: new Date().toISOString(),
    activity: 'chilling',
    activityUpdatedAt: new Date().toISOString(),
    dndEnabled: false,
    lastSeenAt: new Date().toISOString(),
    isOnline: true,
  },
  partner_2: {
    slot: 'partner_2',
    nickname: 'My Love',
    catStyle: 'sakura',
    mood: 'happy',
    moodStatus: 'Thinking of you ~',
    moodUpdatedAt: new Date().toISOString(),
    activity: 'chilling',
    activityUpdatedAt: new Date().toISOString(),
    dndEnabled: false,
    lastSeenAt: new Date().toISOString(),
    isOnline: false,
  },
};

const initialNotes: CoupleNote[] = [
  {
    id: 'welcome-note',
    authorSlot: 'partner_2',
    noteType: 'text',
    content: 'Drink water & take breaks today! Can’t wait for our next date 🌸',
    colorTheme: 'sakura',
    isPinned: true,
    createdAt: new Date().toISOString(),
  },
];

const initialDatePlans: DatePlanItem[] = [
  {
    id: 'date-1',
    title: 'Matcha Cafe & Night Walk',
    vibeTag: 'Cozy',
    stage: 'idea',
    notes: 'Try the strawberry matcha latte and walk by the park',
    createdBy: 'partner_1',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'date-2',
    title: 'Cozy Ramen & Studio Ghibli Night',
    vibeTag: 'Movie',
    stage: 'planned',
    scheduledDate: today,
    scheduledTime: '20:00',
    location: 'Home / Cozy Call',
    notes: 'Order spicy miso ramen + blankets!',
    createdBy: 'partner_2',
    createdAt: new Date().toISOString(),
  },
];

const initialTasks: ScheduleTask[] = [
  {
    id: 'task-1',
    ownerSlot: 'partner_1',
    isPrivate: false,
    taskDate: today,
    startTime: '09:30',
    endTime: '11:00',
    title: 'Deep Focus Session',
    status: 'doing',
    categoryTag: 'Study',
    priority: 'high',
    notes: 'Finish main notes & review checklist',
    subChecklist: [
      { id: 'sc-1', text: 'Review outline', done: true },
      { id: 'sc-2', text: 'Complete practice set', done: false },
    ],
    recurrence: 'daily',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    ownerSlot: 'shared',
    isPrivate: false,
    taskDate: today,
    startTime: '20:00',
    endTime: '22:00',
    title: 'Date Night: Ramen & Movie',
    status: 'todo',
    categoryTag: 'Couple',
    priority: 'medium',
    subChecklist: [],
    recurrence: 'none',
    createdAt: new Date().toISOString(),
  },
];

const LOCAL_STORAGE_KEY = 'purrpair_widget_state_v1';

export const useWidgetStore = create<WidgetStore>((set, get) => ({
  hydrated: false,
  onboarded: false,
  mySlot: 'partner_1',
  activeTab: 'bento',
  viewMode: 'compact',
  isAlwaysOnTop: false,
  personalSeason: 'spring',
  activeRoom: 'living',
  skyMode: 'auto',
  darkMode: true,
  opacity: 0.93,
  pawCoins: 50,
  ownedHats: ['none'],
  supabaseCreds: { supabaseUrl: '', supabaseAnonKey: '', roomCode: '' },
  syncStatus: 'local',
  syncError: null,

  anniversaryDate: today,
  milestones: [],
  sharedSeason: 'spring',
  syncSeasonEnabled: false,
  partners: initialPartners,
  moodLogs: [],
  notes: initialNotes,
  dailyQuestions: {
    [today]: {
      date: today,
      category: defaultPrompt.category,
      promptText: defaultPrompt.text,
      partner1Answer: '',
      partner2Answer: '',
      updatedAt: new Date().toISOString(),
    },
  },
  datePlans: initialDatePlans,
  tasks: initialTasks,
  alarms: [],
  focusSession: {
    isRunning: false,
    mode: 'focus',
    durationMinutes: 25,
    endsAt: null,
    startedBy: null,
    isCoupleSync: true,
  },
  unlockedDecor: [],
  placedDecor: [],
  recentNudges: [],
  notifications: [],
  latestToast: null,
  ringingAlarmId: null,

  setOnSharedMutate: (fn) => set({ _onSharedMutate: fn }),

  hydrate: async () => {
    let raw: string | null = null;
    try {
      if (window.purrpairAPI) {
        raw = await window.purrpairAPI.readLocalState();
      } else {
        raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      }
    } catch {
      raw = null;
    }

    let parsed: Record<string, unknown> = {};
    if (raw) {
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = {};
      }
    }

    // Check pre-baked purrpair.config.json in portable folder
    let bundledCreds: Partial<SupabaseCredentials> | null = null;
    try {
      if (window.purrpairAPI) {
        bundledCreds = await window.purrpairAPI.readBundledConfig();
      }
    } catch {
      bundledCreds = null;
    }

    const savedCreds = (parsed.supabaseCreds as SupabaseCredentials | undefined) || {
      supabaseUrl: '',
      supabaseAnonKey: '',
      roomCode: '',
    };

    const mergedCreds: SupabaseCredentials = {
      supabaseUrl: savedCreds.supabaseUrl || bundledCreds?.supabaseUrl || '',
      supabaseAnonKey: savedCreds.supabaseAnonKey || bundledCreds?.supabaseAnonKey || '',
      roomCode: savedCreds.roomCode || bundledCreds?.roomCode || '',
    };

    const pinned = window.purrpairAPI ? await window.purrpairAPI.getAlwaysOnTop() : false;
    const savedMode = window.purrpairAPI ? await window.purrpairAPI.getViewMode() : 'compact';

    set((state) => ({
      ...state,
      ...(parsed as Partial<WidgetStore>),
      supabaseCreds: mergedCreds,
      isAlwaysOnTop: pinned,
      viewMode: savedMode,
      hydrated: true,
      ringingAlarmId: null,
    }));

    get().ensureTodayQuestion();
  },

  persistLocal: () => {
    const s = get();
    const toSave = {
      onboarded: s.onboarded,
      mySlot: s.mySlot,
      personalSeason: s.personalSeason,
      skyMode: s.skyMode,
      darkMode: s.darkMode,
      opacity: s.opacity,
      pawCoins: s.pawCoins,
      ownedHats: s.ownedHats,
      supabaseCreds: s.supabaseCreds,
      anniversaryDate: s.anniversaryDate,
      milestones: s.milestones,
      sharedSeason: s.sharedSeason,
      syncSeasonEnabled: s.syncSeasonEnabled,
      partners: s.partners,
      moodLogs: s.moodLogs.slice(0, 120),
      notes: s.notes.slice(0, 80),
      dailyQuestions: s.dailyQuestions,
      datePlans: s.datePlans,
      tasks: s.tasks,
      alarms: s.alarms,
      focusSession: s.focusSession,
      unlockedDecor: s.unlockedDecor,
      placedDecor: s.placedDecor,
    };
    const json = JSON.stringify(toSave);
    if (window.purrpairAPI) {
      window.purrpairAPI.writeLocalState(json);
    } else {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, json);
      } catch {
        // ignore quota errors
      }
    }
  },

  completeOnboarding: ({
    mySlot,
    myNickname,
    partnerNickname,
    myCatStyle,
    partnerCatStyle,
    anniversaryDate,
    roomCode,
  }) => {
    const otherSlot: PartnerSlot = mySlot === 'partner_1' ? 'partner_2' : 'partner_1';
    set((state) => ({
      onboarded: true,
      mySlot,
      anniversaryDate: anniversaryDate || state.anniversaryDate,
      supabaseCreds: roomCode
        ? { ...state.supabaseCreds, roomCode: roomCode.trim().toUpperCase() }
        : state.supabaseCreds,
      partners: {
        ...state.partners,
        [mySlot]: {
          ...state.partners[mySlot],
          nickname: myNickname.trim() || (mySlot === 'partner_1' ? 'Me' : 'My Love'),
          catStyle: myCatStyle,
          isOnline: true,
        },
        [otherSlot]: {
          ...state.partners[otherSlot],
          nickname: partnerNickname.trim() || (otherSlot === 'partner_1' ? 'Partner' : 'My Love'),
          catStyle: partnerCatStyle,
        },
      },
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  setActiveTab: (tab) => {
    const nextMode: WindowViewMode = tab === 'bento' ? 'compact' : 'expanded';
    set((s) => ({
      activeTab: tab,
      viewMode: nextMode,
      notifications:
        tab === 'bento'
          ? s.notifications
          : s.notifications.map((n) => (n.tab === tab ? { ...n, read: true } : n)),
    }));
    window.purrpairAPI?.setViewMode(nextMode);
  },

  setViewMode: (mode) => {
    set({ viewMode: mode });
    window.purrpairAPI?.setViewMode(mode);
  },

  setAlwaysOnTop: (pinned) => {
    set({ isAlwaysOnTop: pinned });
    window.purrpairAPI?.setAlwaysOnTop(pinned);
  },

  setSeason: (season) => {
    const s = get();
    if (s.syncSeasonEnabled) {
      set({ personalSeason: season, sharedSeason: season });
      get().persistLocal();
      get()._onSharedMutate?.();
    } else {
      set({ personalSeason: season });
      get().persistLocal();
    }
  },

  setActiveRoom: (room) => set({ activeRoom: room }),

  setSkyMode: (mode) => {
    set({ skyMode: mode });
    get().persistLocal();
  },

  setSyncSeasonEnabled: (enabled) => {
    set((s) => ({
      syncSeasonEnabled: enabled,
      sharedSeason: enabled ? s.personalSeason : s.sharedSeason,
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  setDarkMode: (dark) => {
    set({ darkMode: dark });
    get().persistLocal();
  },

  setOpacity: (opacity) => {
    set({ opacity: Math.max(0.55, Math.min(1, opacity)) });
    get().persistLocal();
  },

  earnCoins: (amount) => {
    if (amount <= 0) return;
    set((s) => ({ pawCoins: (s.pawCoins || 0) + amount }));
    get().persistLocal();
  },

  buyHat: (hatId, price) => {
    const s = get();
    if (s.ownedHats.includes(hatId)) {
      get().equipHat(hatId);
      return true;
    }
    if (s.pawCoins < price) return false;
    set({
      pawCoins: s.pawCoins - price,
      ownedHats: [...s.ownedHats, hatId],
    });
    get().equipHat(hatId);
    return true;
  },

  equipHat: (hatId) => {
    const slot = get().mySlot;
    set((s) => ({
      partners: {
        ...s.partners,
        [slot]: { ...s.partners[slot], catHat: hatId },
      },
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  setSpeechBubble: (text) => {
    const slot = get().mySlot;
    set((s) => ({
      partners: {
        ...s.partners,
        [slot]: { ...s.partners[slot], speechBubble: text.trim().slice(0, 26) },
      },
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  buyDecor: (decorId, price) => {
    const s = get();
    if (s.unlockedDecor.includes(decorId)) {
      get().togglePlacedDecor(decorId);
      return true;
    }
    if (s.pawCoins < price) return false;
    set({
      pawCoins: s.pawCoins - price,
      unlockedDecor: [...s.unlockedDecor, decorId],
      placedDecor: s.placedDecor.includes(decorId) ? s.placedDecor : [...s.placedDecor, decorId],
    });
    get().persistLocal();
    get()._onSharedMutate?.();
    return true;
  },

  togglePlacedDecor: (decorId) => {
    set((s) => {
      if (!s.unlockedDecor.includes(decorId)) return s;
      const isPlaced = s.placedDecor.includes(decorId);
      return {
        placedDecor: isPlaced
          ? s.placedDecor.filter((d) => d !== decorId)
          : [...s.placedDecor, decorId],
      };
    });
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  updateMyProfile: (patch) => {
    const slot = get().mySlot;
    set((s) => ({
      partners: {
        ...s.partners,
        [slot]: { ...s.partners[slot], ...patch, lastSeenAt: new Date().toISOString() },
      },
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  toggleDnd: () => {
    const slot = get().mySlot;
    const current = get().partners[slot].dndEnabled;
    get().updateMyProfile({ dndEnabled: !current });
  },

  setAnniversaryDate: (date) => {
    set({ anniversaryDate: date });
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  addMilestone: (title, date, recurringYearly) => {
    set((s) => ({
      milestones: [...s.milestones, { id: uid(), title, date, recurringYearly }],
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  deleteMilestone: (id) => {
    set((s) => ({ milestones: s.milestones.filter((m) => m.id !== id) }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  setSupabaseCreds: (creds) => {
    set({ supabaseCreds: creds });
    get().persistLocal();
    window.purrpairAPI?.writeBundledConfig(creds);
  },

  setSyncStatus: (syncStatus, err = null) => set({ syncStatus, syncError: err }),

  setOnlineSlots: (onlineSlots) => {
    const mySlot = get().mySlot;
    set((s) => ({
      partners: {
        partner_1: {
          ...s.partners.partner_1,
          isOnline: mySlot === 'partner_1' || onlineSlots.includes('partner_1'),
        },
        partner_2: {
          ...s.partners.partner_2,
          isOnline: mySlot === 'partner_2' || onlineSlots.includes('partner_2'),
        },
      },
    }));
  },

  setMyMood: (mood, status) => {
    const slot = get().mySlot;
    const now = new Date().toISOString();
    const entry: MoodLogEntry = {
      id: uid(),
      partnerSlot: slot,
      mood,
      status: status.trim(),
      createdAt: now,
    };
    set((s) => ({
      partners: {
        ...s.partners,
        [slot]: {
          ...s.partners[slot],
          mood,
          moodStatus: status.trim(),
          moodUpdatedAt: now,
        },
      },
      moodLogs: [entry, ...s.moodLogs].slice(0, 120),
      pawCoins: (s.pawCoins || 0) + 5,
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  setMyActivity: (activity) => {
    const slot = get().mySlot;
    const now = new Date().toISOString();
    const actMeta = ACTIVITIES[activity];
    const isHug = activity === 'missing';
    const hugExpiresAt = isHug ? new Date(Date.now() + 9000).toISOString() : undefined;

    set((s) => ({
      activeRoom: actMeta.room,
      partners: {
        ...s.partners,
        [slot]: {
          ...s.partners[slot],
          activity,
          activityUpdatedAt: now,
          hugExpiresAt: isHug ? hugExpiresAt : s.partners[slot].hugExpiresAt,
        },
      },
    }));
    if (isHug) {
      get().pushNudge('hug', slot);
    }
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  pushNudge: (type, fromSlot) => {
    const sender = fromSlot || get().mySlot;
    const evt: NudgeEvent = {
      id: uid(),
      fromSlot: sender,
      type,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ recentNudges: [...s.recentNudges.slice(-5), evt] }));
    setTimeout(() => {
      set((s) => ({ recentNudges: s.recentNudges.filter((n) => n.id !== evt.id) }));
    }, 2400);

    if (sender !== get().mySlot) {
      const name = get().partners[sender]?.nickname || 'Partner';
      const labels: Record<NudgeType, { icon: string; msg: string }> = {
        heart: { icon: '💖', msg: `${name} sent you a heart!` },
        hug: { icon: '🫂', msg: `${name} sent you a warm hug!` },
        pet: { icon: '🐾', msg: `${name} petted your pixel cat!` },
        coffee: { icon: '☕', msg: `${name} brought you cozy tea!` },
        treat: { icon: '🐟', msg: `${name} offered a fish treat & apology!` },
      };
      const info = labels[type] || labels.heart;
      get().addNotification('moods', info.icon, info.msg);
    }
  },

  addNotification: (tab, icon, text) => {
    const item: NotificationItem = {
      id: uid(),
      tab,
      icon,
      text,
      createdAt: new Date().toISOString(),
      read: get().activeTab === tab && get().viewMode !== 'mini',
    };
    set((s) => ({
      notifications: [item, ...s.notifications].slice(0, 25),
      latestToast: item,
    }));
    setTimeout(() => {
      set((s) => (s.latestToast?.id === item.id ? { latestToast: null } : s));
    }, 4500);
  },

  markTabRead: (tab) => {
    set((s) => ({
      notifications: s.notifications.map((n) => (n.tab === tab ? { ...n, read: true } : n)),
    }));
  },

  markAllNotificationsRead: () => {
    set((s) => ({
      notifications: s.notifications.map((n) => ({ ...n, read: true })),
    }));
  },

  dismissToast: () => set({ latestToast: null }),

  addNote: ({ noteType, content, colorTheme }) => {
    const note: CoupleNote = {
      id: uid(),
      authorSlot: get().mySlot,
      noteType,
      content,
      colorTheme,
      isPinned: false,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ notes: [note, ...s.notes].slice(0, 80), pawCoins: (s.pawCoins || 0) + 5 }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  togglePinNote: (id) => {
    set((s) => ({
      notes: s.notes.map((n) => (n.id === id ? { ...n, isPinned: !n.isPinned } : n)),
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  deleteNote: (id) => {
    set((s) => ({ notes: s.notes.filter((n) => n.id !== id) }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  ensureTodayQuestion: () => {
    const t = getTodayStr();
    const existing = get().dailyQuestions[t];
    if (existing) return existing;
    const p = getDailyPromptForDate(t);
    const created: DailyQuestionEntry = {
      date: t,
      category: p.category,
      promptText: p.text,
      partner1Answer: '',
      partner2Answer: '',
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({ dailyQuestions: { ...s.dailyQuestions, [t]: created } }));
    return created;
  },

  submitDailyAnswer: (date, answer) => {
    const slot = get().mySlot;
    const entry = get().dailyQuestions[date] || get().ensureTodayQuestion();
    const prevAnswered = slot === 'partner_1' ? Boolean(entry.partner1Answer) : Boolean(entry.partner2Answer);
    const updated: DailyQuestionEntry = {
      ...entry,
      partner1Answer: slot === 'partner_1' ? answer.trim() : entry.partner1Answer,
      partner2Answer: slot === 'partner_2' ? answer.trim() : entry.partner2Answer,
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({
      dailyQuestions: { ...s.dailyQuestions, [date]: updated },
      pawCoins: prevAnswered ? s.pawCoins : (s.pawCoins || 0) + 20,
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  setCustomDailyPrompt: (date, promptText) => {
    const updated: DailyQuestionEntry = {
      date,
      category: 'Custom',
      promptText: promptText.trim(),
      partner1Answer: '',
      partner2Answer: '',
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({ dailyQuestions: { ...s.dailyQuestions, [date]: updated } }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  addDatePlan: (item) => {
    const plan: DatePlanItem = {
      ...item,
      id: uid(),
      createdBy: get().mySlot,
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ datePlans: [plan, ...s.datePlans] }));
    // If scheduled, also add a shared couple task on that date!
    if (item.stage === 'planned' && item.scheduledDate) {
      get().addTask({
        title: `Date: ${item.title}`,
        ownerSlot: 'shared',
        isPrivate: false,
        taskDate: item.scheduledDate,
        startTime: item.scheduledTime,
        categoryTag: 'Couple',
        priority: 'high',
        notes: item.location ? `Location: ${item.location}` : item.notes,
        recurrence: 'none',
      });
    } else {
      get().persistLocal();
      get()._onSharedMutate?.();
    }
  },

  updateDatePlan: (id, patch) => {
    set((s) => ({
      datePlans: s.datePlans.map((d) => (d.id === id ? { ...d, ...patch } : d)),
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  deleteDatePlan: (id) => {
    set((s) => ({ datePlans: s.datePlans.filter((d) => d.id !== id) }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  addTask: (task) => {
    const created: ScheduleTask = {
      ...task,
      id: uid(),
      status: 'todo',
      subChecklist: [],
      createdAt: new Date().toISOString(),
    };
    set((s) => ({ tasks: [...s.tasks, created] }));
    get().persistLocal();
    if (!created.isPrivate) get()._onSharedMutate?.();
  },

  updateTask: (id, patch) => {
    set((s) => ({
      tasks: s.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  cycleTaskStatus: (id) => {
    const order: TaskStatus[] = ['todo', 'doing', 'done'];
    let earned = 0;
    set((s) => ({
      tasks: s.tasks.map((t) => {
        if (t.id !== id) return t;
        const next = order[(order.indexOf(t.status) + 1) % order.length];
        if (next === 'done' && t.status !== 'done') earned = 5;
        return { ...t, status: next };
      }),
      pawCoins: (s.pawCoins || 0) + earned,
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  deleteTask: (id) => {
    set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  toggleSubCheck: (taskId, subId) => {
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? {
              ...t,
              subChecklist: t.subChecklist.map((sc) =>
                sc.id === subId ? { ...sc, done: !sc.done } : sc
              ),
            }
          : t
      ),
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  addSubCheck: (taskId, text) => {
    if (!text.trim()) return;
    set((s) => ({
      tasks: s.tasks.map((t) =>
        t.id === taskId
          ? { ...t, subChecklist: [...t.subChecklist, { id: uid(), text: text.trim(), done: false }] }
          : t
      ),
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  rolloverUnfinishedTasks: () => {
    const t = getTodayStr();
    const mySlot = get().mySlot;
    let moved = 0;
    set((s) => ({
      tasks: s.tasks.map((task) => {
        if (
          (task.ownerSlot === mySlot || task.ownerSlot === 'shared') &&
          task.taskDate < t &&
          task.status !== 'done'
        ) {
          moved++;
          return { ...task, taskDate: t };
        }
        return task;
      }),
    }));
    if (moved > 0) {
      get().persistLocal();
      get()._onSharedMutate?.();
    }
    return moved;
  },

  addAlarm: (alarm) => {
    const item: AlarmItem = {
      ...alarm,
      id: uid(),
      createdBy: get().mySlot,
    };
    set((s) => ({ alarms: [...s.alarms, item] }));
    get().persistLocal();
    if (item.target !== 'self') get()._onSharedMutate?.();
  },

  updateAlarm: (id, patch) => {
    set((s) => ({
      alarms: s.alarms.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  deleteAlarm: (id) => {
    set((s) => ({ alarms: s.alarms.filter((a) => a.id !== id) }));
    get().persistLocal();
    get()._onSharedMutate?.();
  },

  setRingingAlarm: (alarmId) => set({ ringingAlarmId: alarmId }),

  startFocus: (durationMinutes, mode, isCoupleSync, linkedTaskTitle) => {
    const endsAt = new Date(Date.now() + durationMinutes * 60 * 1000).toISOString();
    set({
      focusSession: {
        isRunning: true,
        mode,
        durationMinutes,
        endsAt,
        startedBy: get().mySlot,
        linkedTaskTitle,
        isCoupleSync,
      },
    });
    get().persistLocal();
    if (isCoupleSync) get()._onSharedMutate?.();
  },

  stopFocus: () => {
    const wasSynced = get().focusSession.isCoupleSync;
    set((s) => ({
      focusSession: {
        ...s.focusSession,
        isRunning: false,
        endsAt: null,
      },
    }));
    get().persistLocal();
    if (wasSynced) get()._onSharedMutate?.();
  },

  getSharedSnapshot: () => {
    const s = get();
    return {
      anniversaryDate: s.anniversaryDate,
      milestones: s.milestones,
      sharedSeason: s.sharedSeason,
      syncSeasonEnabled: s.syncSeasonEnabled,
      partners: s.partners,
      moodLogs: s.moodLogs.slice(0, 80),
      notes: s.notes.slice(0, 60),
      dailyQuestions: s.dailyQuestions,
      datePlans: s.datePlans,
      sharedTasks: s.tasks.filter((t) => !t.isPrivate),
      sharedAlarms: s.alarms.filter((a) => a.target !== 'self'),
      focusSession: s.focusSession,
      unlockedDecor: s.unlockedDecor,
      placedDecor: s.placedDecor,
      updatedAt: new Date().toISOString(),
    };
  },

  applyRemoteSnapshot: (remote) => {
    const s = get();
    const mySlot = s.mySlot;
    const otherSlot: PartnerSlot = mySlot === 'partner_1' ? 'partner_2' : 'partner_1';
    const prevOther = s.partners[otherSlot];
    const remoteOther = remote.partners?.[otherSlot];
    const partnerName = remoteOther?.nickname || prevOther.nickname || 'Partner';

    // Detect partner interactions for in-widget & tab-bar notifications
    const incomingNotifs: { tab: ActiveTab; icon: string; text: string }[] = [];

    // 1. New note or doodle from partner
    const prevNoteIds = new Set(s.notes.map((n) => n.id));
    const newPartnerNote = (remote.notes || []).find(
      (n) => n.authorSlot === otherSlot && !prevNoteIds.has(n.id)
    );
    if (newPartnerNote) {
      incomingNotifs.push({
        tab: 'notes',
        icon: newPartnerNote.noteType === 'doodle' ? '🎨' : '💌',
        text:
          newPartnerNote.noteType === 'doodle'
            ? `${partnerName} drew a new doodle!`
            : `${partnerName} left a sticky note!`,
      });
    }

    // 2. Mood or Activity change from partner
    if (
      remoteOther &&
      remoteOther.moodUpdatedAt &&
      remoteOther.moodUpdatedAt !== prevOther.moodUpdatedAt &&
      (remoteOther.mood !== prevOther.mood || remoteOther.moodStatus !== prevOther.moodStatus)
    ) {
      if (remoteOther.mood === 'mad') {
        incomingNotifs.push({
          tab: 'moods',
          icon: '💢',
          text: `${partnerName} is Mad — send a treat!`,
        });
      } else if (remoteOther.mood === 'sulking') {
        incomingNotifs.push({
          tab: 'moods',
          icon: '🌧️',
          text: `${partnerName} is Sulking — pat them!`,
        });
      } else {
        incomingNotifs.push({
          tab: 'moods',
          icon: '✨',
          text: `${partnerName} is feeling ${remoteOther.mood}`,
        });
      }
    }

    if (
      remoteOther &&
      remoteOther.activityUpdatedAt &&
      remoteOther.activityUpdatedAt !== prevOther.activityUpdatedAt &&
      remoteOther.activity
    ) {
      const act = ACTIVITIES[remoteOther.activity];
      if (act) {
        incomingNotifs.push({
          tab: 'moods',
          icon: act.emoji,
          text:
            remoteOther.activity === 'missing'
              ? `${partnerName} misses you & sent a hug! 🫂`
              : `${partnerName}: ${act.label}`,
        });
      }
    }

    // 3. Partner answered today's daily bonding question
    const todayKey = getTodayStr();
    const prevQ = s.dailyQuestions[todayKey];
    const remQ = remote.dailyQuestions?.[todayKey];
    const prevAns = otherSlot === 'partner_1' ? prevQ?.partner1Answer : prevQ?.partner2Answer;
    const remAns = otherSlot === 'partner_1' ? remQ?.partner1Answer : remQ?.partner2Answer;
    if (remAns && remAns !== prevAns) {
      incomingNotifs.push({
        tab: 'question',
        icon: '💬',
        text: `${partnerName} answered today's question!`,
      });
    }

    // 4. Partner added a new date plan
    const prevDateIds = new Set(s.datePlans.map((d) => d.id));
    const newDate = (remote.datePlans || []).find(
      (d) => d.createdBy === otherSlot && !prevDateIds.has(d.id)
    );
    if (newDate) {
      incomingNotifs.push({
        tab: 'dates',
        icon: '🗓️',
        text: `${partnerName} added date: ${newDate.title}`,
      });
    }

    // 5. Partner added a shared schedule task
    const prevTaskIds = new Set(s.tasks.map((t) => t.id));
    const newSharedTask = (remote.sharedTasks || []).find(
      (t) => t.ownerSlot === 'shared' && !prevTaskIds.has(t.id)
    );
    if (newSharedTask) {
      incomingNotifs.push({
        tab: 'schedule',
        icon: '📅',
        text: `New shared task: ${newSharedTask.title}`,
      });
    }

    // 6. Partner unlocked new shared room decor
    const prevDecorSet = new Set(s.unlockedDecor);
    const newlyUnlocked = (remote.unlockedDecor || []).filter((d) => !prevDecorSet.has(d));
    if (newlyUnlocked.length > 0) {
      incomingNotifs.push({
        tab: 'shop',
        icon: '🛍️',
        text: `${partnerName} added new room decor!`,
      });
    }

    const mergedUnlockedDecor = Array.from(
      new Set([...(s.unlockedDecor || []), ...(remote.unlockedDecor || [])])
    );

    // Preserve local private tasks & local-only 'self' alarms
    const localPrivateTasks = s.tasks.filter((t) => t.isPrivate && t.ownerSlot === mySlot);
    const mergedTasks = [...(remote.sharedTasks || []), ...localPrivateTasks];

    const localSelfAlarms = s.alarms.filter((a) => a.target === 'self' && a.createdBy === mySlot);
    const mergedAlarms = [...(remote.sharedAlarms || []), ...localSelfAlarms];

    set({
      anniversaryDate: remote.anniversaryDate || s.anniversaryDate,
      milestones: remote.milestones || s.milestones,
      sharedSeason: remote.sharedSeason || s.sharedSeason,
      syncSeasonEnabled:
        typeof remote.syncSeasonEnabled === 'boolean'
          ? remote.syncSeasonEnabled
          : s.syncSeasonEnabled,
      personalSeason: remote.syncSeasonEnabled && remote.sharedSeason ? remote.sharedSeason : s.personalSeason,
      partners: {
        ...s.partners,
        [otherSlot]: {
          ...(remoteOther || prevOther),
          isOnline: prevOther.isOnline,
        },
      },
      moodLogs: remote.moodLogs || s.moodLogs,
      notes: remote.notes || s.notes,
      dailyQuestions: { ...s.dailyQuestions, ...(remote.dailyQuestions || {}) },
      datePlans: remote.datePlans || s.datePlans,
      tasks: mergedTasks,
      alarms: mergedAlarms,
      focusSession: remote.focusSession?.isCoupleSync ? remote.focusSession : s.focusSession,
      unlockedDecor: mergedUnlockedDecor,
      placedDecor: remote.placedDecor !== undefined ? remote.placedDecor : s.placedDecor,
    });

    for (const n of incomingNotifs) {
      get().addNotification(n.tab, n.icon, n.text);
    }
    get().persistLocal();
  },
}));
