import { createClient, RealtimeChannel, SupabaseClient } from '@supabase/supabase-js';
import { NudgeType, PartnerSlot, SupabaseCredentials } from '../types';
import { SharedSyncPayload, useWidgetStore } from './useWidgetStore';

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
        const state = channel.presenceState();
        const online: PartnerSlot[] = [];
        if (state['partner_1']?.length) online.push('partner_1');
        if (state['partner_2']?.length) online.push('partner_2');
        useWidgetStore.getState().setOnlineSlots(online);
      })
      .on('broadcast', { event: 'nudge' }, ({ payload }) => {
        if (payload?.fromSlot && payload.fromSlot !== useWidgetStore.getState().mySlot) {
          useWidgetStore.getState().pushNudge(payload.type as NudgeType, payload.fromSlot);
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
  const snapshot = useWidgetStore.getState().getSharedSnapshot();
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
