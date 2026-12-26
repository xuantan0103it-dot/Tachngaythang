import { contextBridge, ipcRenderer, webUtils } from 'electron';

contextBridge.exposeInMainWorld('desktop', {
  extractDates: (body: unknown) => ipcRenderer.invoke('extract-dates', body),
  loadDates: () => ipcRenderer.invoke('dates:load'),
  saveDates: (items: unknown) => ipcRenderer.invoke('dates:save', items),
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setApiKey: (key: string) => ipcRenderer.invoke('api-key:set', key),
  setModel: (model: string) => ipcRenderer.invoke('settings:model', model),
  listModels: () => ipcRenderer.invoke('models:list'),
  openApiKeyPage: () => ipcRenderer.invoke('api-key:page'),
  pickFolder: () => ipcRenderer.invoke('files:pick-folder'),
  pickFiles: () => ipcRenderer.invoke('files:pick'),
  describeDropped: (files: File[]) => ipcRenderer.invoke('files:describe', files.map((f) => webUtils.getPathForFile(f)).filter(Boolean)),
  readFile: (path: string) => ipcRenderer.invoke('files:read', path),
  saveExcel: (fileName: string, data: Uint8Array) => ipcRenderer.invoke('excel:save', fileName, data),
  showInFolder: (path: string) => ipcRenderer.invoke('files:show', path),
});
