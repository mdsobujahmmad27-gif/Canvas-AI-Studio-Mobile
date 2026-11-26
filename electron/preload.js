'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// Expose only named, narrowly scoped IPC operations; never expose ipcRenderer itself.
const localAI = Object.freeze({
  isElectron: true,
  getBinaryStatus: () => ipcRenderer.invoke('local-ai:binary-status'),
  downloadBinary: () => ipcRenderer.invoke('local-ai:download-binary'),
  listModels: () => ipcRenderer.invoke('local-ai:list-models'),
  downloadModel: (modelId) => ipcRenderer.invoke('local-ai:download-model', modelId),
  downloadAuxiliary: (auxKey) => ipcRenderer.invoke('local-ai:download-auxiliary', auxKey),
  deleteModel: (modelId) => ipcRenderer.invoke('local-ai:delete-model', modelId),
  generate: (params) => ipcRenderer.invoke('local-ai:generate', params),
  cancelGeneration: () => ipcRenderer.invoke('local-ai:cancel-generation'),
  wan2gp: Object.freeze({
    getConfig: () => ipcRenderer.invoke('wan2gp:get-config'),
    setConfig: (cfg) => ipcRenderer.invoke('wan2gp:set-config', cfg),
    setUrl: (url) => ipcRenderer.invoke('wan2gp:set-url', url),
    check: (cfg) => ipcRenderer.invoke('wan2gp:check', cfg),
    pickFolder: () => ipcRenderer.invoke('wan2gp:pick-folder'),
    probe: (url) => ipcRenderer.invoke('wan2gp:probe', url),
    listModels: () => ipcRenderer.invoke('wan2gp:list-models'),
    generate: (params) => ipcRenderer.invoke('wan2gp:generate', params),
    cancelGeneration: () => ipcRenderer.invoke('wan2gp:cancel-generation'),
    uploadFile: (payload) => ipcRenderer.invoke('wan2gp:upload-file', payload),
  }),
  onProgress: (callback) => subscribe('local-ai:progress', callback),
  onDownloadProgress: (callback) => subscribe('local-ai:download-progress', callback),
});

function subscribe(channel, callback) {
  if (typeof callback !== 'function') throw new TypeError('callback must be a function');
  const listener = (_event, data) => callback(data);
  ipcRenderer.on(channel, listener);
  return () => ipcRenderer.removeListener(channel, listener);
}

contextBridge.exposeInMainWorld('localAI', localAI);
