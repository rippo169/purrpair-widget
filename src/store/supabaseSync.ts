import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { NudgeType, PartnerSlot, SupabaseCredentials } from '../types';
import { SharedSyncPayload, useWidgetStore } from './useWidgetStore';

export interface LiveDoodleStroke {
  fromSlot: PartnerSlot;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  size: number;
}

type DoodleListener = (evt: { type: 'stroke'; stroke: LiveDoodleStroke } | { type: 'clear'; fromSlot: PartnerSlot }) => void;
const doodleListeners = new Set<DoodleListener>();

export function subscribeLiveDoodle(fn: DoodleListener): () => void {
  doodleListeners.add(fn);
  return () => {
    doodleListeners.delete(fn);
  };
}

export function broadcastDoodleStroke(stroke: Omit<LiveDoodleStroke, 'fromSlot'>): void {
  if (!channel) return;
  const fromSlot = useWidgetStore.getState().mySlot;
  channel.send({
    type: 'broadcast',
    event: 'doodle_stroke',
    payload: { ...stroke, fromSlot },
  });
}

export function broadcastDoodleClear(): void {
  if (!channel) return;
  const fromSlot = useWidgetStore.getState().mySlot;
  channel.send({
    type: 'broadcast',
    event: 'doodle_clear',
    payload: { fromSlot },
  });
}

let client: SupabaseClient | null = null;
let channel: RealtimeChannel | null = null;
let activeRoomCode = '';
let pushTimer: ReturnType<typeof setTimeout> | null = null;

export function disconnectSupabase(): void {
  if (pushTimer) {
    clearTimeout(pushTimer);
    pushTimer = null;
  }
  if (channel) {
    channel.unsubscribe();
    channel = null;
  }
  client = null;
  activeRoomCode = '';
  useWidgetStore.getState().setSyncStatus('local', null);
}

export async function connectSupabase(creds: SupabaseCredentials): Promise<void> {
  disconnectSupabase();

  const url = creds.supabaseUrl.trim();
  const key = creds.supabaseAnonKey.trim();
  const room = creds.roomCode.trim().toUpperCase();

  if (!url || !key || !room) {
    useWidgetStore.getState().setSyncStatus('local', null);
    return;
  }

  useWidgetStore.getState().setSyncStatus('connecting', null);

  try {
    client = createClient(url, key, {
      realtime: { params: { eventsPerSecond: 6 } },
    });
    activeRoomCode = room;

    // 1. Fetch existing room state if present
    const { data, error } = await client
      .from('couple_rooms')
      .select('shared_state')
      .eq('room_code', room)
      .maybeSingle();

    if (error) {
      useWidgetStore.getState().setSyncStatus('error', error.message);
      return;
    }

    if (data && data.shared_state && Object.keys(data.shared_state).length > 0) {
      useWidgetStore.getState().applyRemoteSnapshot(data.shared_state as SharedSyncPayload);
    } else {
      await pushSharedStateNow();
    }

    // 2. Subscribe to Realtime Presence + Broadcasts + DB changes
    const mySlot = useWidgetStore.getState().mySlot;
    channel = client.channel(`couple-room:${room}`, {
      config: { presence: { key: mySlot } },
    });

    channel
      .on('presence', { event: 'sync' }, () => {
        if (!channel) return;
        const state = channel.presenceState<{ slot?: PartnerSlot }>();
        const online = new Set<PartnerSlot>();
        if (state['partner_1']?.length) online.add('partner_1');
        if (state['partner_2']?.length) online.add('partner_2');
        for (const entries of Object.values(state)) {
          for (const entry of entries) {
            if (entry?.slot === 'partner_1' || entry?.slot === 'partner_2') {
              online.add(entry.slot);
            }
          }
        }
        useWidgetStore.getState().setOnlineSlots(Array.from(online));
      })
      .on('broadcast', { event: 'nudge' }, ({ payload }) => {
        if (payload?.fromSlot && payload.fromSlot !== useWidgetStore.getState().mySlot) {
          useWidgetStore.getState().pushNudge(payload.type as NudgeType, payload.fromSlot);
        }
      })
      .on('broadcast', { event: 'state_sync' }, ({ payload }) => {
        if (payload?.fromSlot && payload.fromSlot !== useWidgetStore.getState().mySlot && payload?.snapshot) {
          useWidgetStore.getState().applyRemoteSnapshot(payload.snapshot as SharedSyncPayload);
        }
      })
      .on('broadcast', { event: 'doodle_stroke' }, ({ payload }) => {
        if (payload?.fromSlot && payload.fromSlot !== useWidgetStore.getState().mySlot) {
          doodleListeners.forEach((fn) => fn({ type: 'stroke', stroke: payload as LiveDoodleStroke }));
        }
      })
      .on('broadcast', { event: 'doodle_clear' }, ({ payload }) => {
        if (payload?.fromSlot && payload.fromSlot !== useWidgetStore.getState().mySlot) {
          doodleListeners.forEach((fn) => fn({ type: 'clear', fromSlot: payload.fromSlot }));
        }
      })
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'couple_rooms',
          filter: `room_code=eq.${room}`,
        },
        (payload) => {
          const row = payload.new as { shared_state?: SharedSyncPayload } | undefined;
          if (row?.shared_state) {
            useWidgetStore.getState().applyRemoteSnapshot(row.shared_state);
          }
        }
      )
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel?.track({ slot: useWidgetStore.getState().mySlot, onlineAt: new Date().toISOString() });
          useWidgetStore.getState().setSyncStatus('connected', null);
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') {
          useWidgetStore.getState().setSyncStatus('error', 'Realtime connection interrupted');
        }
      });

    useWidgetStore.getState().setOnSharedMutate(schedulePushSharedState);
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Failed to connect to Supabase';
    useWidgetStore.getState().setSyncStatus('error', msg);
  }
}

export function schedulePushSharedState(): void {
  if (!client || !activeRoomCode) return;
  if (pushTimer) clearTimeout(pushTimer);
  pushTimer = setTimeout(() => {
    pushSharedStateNow();
  }, 450);
}

export async function pushSharedStateNow(): Promise<void> {
  if (!client || !activeRoomCode) return;
  const mySlot = useWidgetStore.getState().mySlot;
  const snapshot = useWidgetStore.getState().getSharedSnapshot();

  // Broadcast immediately for <50ms real-time updates
  if (channel) {
    channel.send({
      type: 'broadcast',
      event: 'state_sync',
      payload: { fromSlot: mySlot, snapshot },
    });
  }

  await client.from('couple_rooms').upsert(
    {
      room_code: activeRoomCode,
      shared_state: snapshot,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'room_code' }
  );
}

export function broadcastNudge(type: NudgeType): void {
  const fromSlot = useWidgetStore.getState().mySlot;
  useWidgetStore.getState().pushNudge(type, fromSlot);
  if (channel) {
    channel.send({
      type: 'broadcast',
      event: 'nudge',
      payload: { type, fromSlot, at: new Date().toISOString() },
    });
  }
}
