import { contextBridge, ipcRenderer } from 'electron';

export interface AlarmToastPayload {
  alarmId: string;
  title: string;
  subtitle: string;
  fromPartner?: string;
}

export interface DesktopConfig {
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  roomCode?: string;
  githubToken?: string;
}

export type WindowViewMode = 'mini' | 'compact' | 'expanded';

const api = {
  isElectron: true,
  getAlwaysOnTop: (): Promise<boolean> => ipcRenderer.invoke('window:get-always-on-top'),
  setAlwaysOnTop: (pinned: boolean): Promise<boolean> =>
    ipcRenderer.invoke('window:set-always-on-top', pinned),
  setViewMode: (mode: WindowViewMode): Promise<WindowViewMode> =>
    ipcRenderer.invoke('window:set-view-mode', mode),
  getViewMode: (): Promise<WindowViewMode> => ipcRenderer.invoke('window:get-view-mode'),
  cycleMonitor: (): Promise<string> => ipcRenderer.invoke('window:cycle-monitor'),
  getMonitorLabel: (): Promise<string> => ipcRenderer.invoke('window:get-monitor-label'),
  hideToTray: (): Promise<void> => ipcRenderer.invoke('window:hide-to-tray'),
  getAutoStart: (): Promise<boolean> => ipcRenderer.invoke('app:get-auto-start'),
  setAutoStart: (enabled: boolean): Promise<boolean> =>
    ipcRenderer.invoke('app:set-auto-start', enabled),
  getAppVersion: (): Promise<string> => ipcRenderer.invoke('app:get-version'),
  checkForUpdates: (): Promise<{ status: string; message?: string }> =>
    ipcRenderer.invoke('app:check-updates'),
  installUpdateNow: (): Promise<void> => ipcRenderer.invoke('app:install-update'),
  onUpdaterStatus: (cb: (payload: { status: string; message?: string }) => void) => {
    const listener = (
      _e: Electron.IpcRendererEvent,
      payload: { status: string; message?: string }
    ) => cb(payload);
    ipcRenderer.on('updater:status', listener);
    return () => ipcRenderer.removeListener('updater:status', listener);
  },
  pickAudioFile: (): Promise<{ path: string; name: string; url: string } | null> =>
    ipcRenderer.invoke('dialog:pick-audio'),
  getAudioUrl: (filePath: string): Promise<string> =>
    ipcRenderer.invoke('audio:get-url', filePath),
  readLocalState: (): Promise<string | null> => ipcRenderer.invoke('storage:read'),
  writeLocalState: (json: string): Promise<boolean> => ipcRenderer.invoke('storage:write', json),
  readBundledConfig: (): Promise<DesktopConfig | null> => ipcRenderer.invoke('config:read-bundled'),
  writeBundledConfig: (cfg: DesktopConfig): Promise<boolean> =>
    ipcRenderer.invoke('config:write-bundled', cfg),
  showAlarmToast: (payload: AlarmToastPayload): Promise<void> =>
    ipcRenderer.invoke('alarm:show-toast', payload),
  closeAlarmToast: (): Promise<void> => ipcRenderer.invoke('alarm:close-toast'),
  sendAlarmAction: (action: 'dismiss' | 'snooze-5' | 'snooze-10', alarmId: string): Promise<void> =>
    ipcRenderer.invoke('alarm:toast-action', { action, alarmId }),
  onAlarmToastData: (cb: (payload: AlarmToastPayload) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, data: AlarmToastPayload) => cb(data);
    ipcRenderer.on('alarm:toast-data', listener);
    return () => ipcRenderer.removeListener('alarm:toast-data', listener);
  },
  onAlarmAction: (cb: (data: { action: 'dismiss' | 'snooze-5' | 'snooze-10'; alarmId: string }) => void) => {
    const listener = (
      _e: Electron.IpcRendererEvent,
      data: { action: 'dismiss' | 'snooze-5' | 'snooze-10'; alarmId: string }
    ) => cb(data);
    ipcRenderer.on('alarm:action-from-toast', listener);
    return () => ipcRenderer.removeListener('alarm:action-from-toast', listener);
  },
  onTrayTogglePin: (cb: (pinned: boolean) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, pinned: boolean) => cb(pinned);
    ipcRenderer.on('tray:pin-changed', listener);
    return () => ipcRenderer.removeListener('tray:pin-changed', listener);
  },
  onTrayToggleDnd: (cb: () => void) => {
    const listener = () => cb();
    ipcRenderer.on('tray:toggle-dnd', listener);
    return () => ipcRenderer.removeListener('tray:toggle-dnd', listener);
  },
  onViewModeChanged: (cb: (mode: WindowViewMode) => void) => {
    const listener = (_e: Electron.IpcRendererEvent, mode: WindowViewMode) => cb(mode);
    ipcRenderer.on('window:view-mode-changed', listener);
    return () => ipcRenderer.removeListener('window:view-mode-changed', listener);
  },
};

contextBridge.exposeInMainWorld('purrpairAPI', api);
