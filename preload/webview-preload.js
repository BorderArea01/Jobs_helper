const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronBridge', {
  // Send log to control panel
  log: (msg) => ipcRenderer.send('automation:log', msg),

  // Send status update to control panel
  sendStatus: (status) => ipcRenderer.send('automation:status', status),

  // Listen for start command from control panel
  onStart: (callback) => {
    ipcRenderer.on('automation:start', (event, config) => callback(config));
  },

  // Listen for stop command
  onStop: (callback) => {
    ipcRenderer.on('automation:stop', () => callback());
  },

  // Listen for settings changes
  onSettingsChanged: (callback) => {
    ipcRenderer.on('settings:changed', (event, data) => callback(data));
  },

  onBatchSettingsChanged: (callback) => {
    ipcRenderer.on('settings:batchChanged', (event, data) => callback(data));
  },

  // Network fetch (goes through main process, bypasses CORS)
  fetch: async (url, options = {}) => {
    const result = await ipcRenderer.invoke('net:fetch', url, {
      method: options.method || 'GET',
      headers: options.headers || {},
      body: options.body || null,
    });
    return {
      ok: result.ok,
      status: result.status,
      text: async () => result.text,
      json: async () => JSON.parse(result.text),
    };
  },
});
