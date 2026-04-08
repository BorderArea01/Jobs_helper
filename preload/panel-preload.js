const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('panel', {
  // Settings
  getSettings: () => ipcRenderer.invoke('settings:get'),
  setSetting: (key, value) => ipcRenderer.invoke('settings:set', key, value),
  setSettings: (obj) => ipcRenderer.invoke('settings:setBatch', obj),

  // Automation control
  startAutomation: (config) => ipcRenderer.send('automation:start', config),
  stopAutomation: () => ipcRenderer.send('automation:stop'),

  // Listen for logs from automation
  onLog: (callback) => {
    ipcRenderer.on('automation:log', (event, msg) => callback(msg));
  },

  // Listen for status updates
  onStatus: (callback) => {
    ipcRenderer.on('automation:status', (event, status) => callback(status));
  },

  // Activation
  verifyActivation: (cardKey) => ipcRenderer.invoke('activation:verify', cardKey),
});
