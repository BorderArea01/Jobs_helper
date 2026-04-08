const { app, BrowserWindow, BrowserView, ipcMain, Tray, Menu, nativeImage, session, net } = require('electron');
const path = require('path');
const fs = require('fs');
const store = require('./lib/store');

let mainWindow = null;
let panelWindow = null;
let tray = null;

const ZHIPIN_URL = 'https://www.zhipin.com/web/geek/job';

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    title: 'BOSS海投助手',
    icon: path.join(__dirname, 'renderer/assets/icon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload/webview-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  // Strip CSP headers to allow script injection
  session.defaultSession.webRequest.onHeadersReceived((details, callback) => {
    const headers = { ...details.responseHeaders };
    delete headers['content-security-policy'];
    delete headers['Content-Security-Policy'];
    delete headers['content-security-policy-report-only'];
    delete headers['Content-Security-Policy-Report-Only'];
    callback({ responseHeaders: headers });
  });

  mainWindow.loadURL(ZHIPIN_URL);

  // Inject automation script after page loads
  mainWindow.webContents.on('did-finish-load', () => {
    injectAutomation();
  });

  // Also handle SPA navigation
  mainWindow.webContents.on('did-navigate-in-page', () => {
    injectAutomation();
  });

  mainWindow.on('close', (e) => {
    if (tray) {
      e.preventDefault();
      mainWindow.hide();
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function injectAutomation() {
  if (!mainWindow) return;
  const url = mainWindow.webContents.getURL();
  if (!url.includes('zhipin.com/web/')) return;

  const bridgeCode = fs.readFileSync(path.join(__dirname, 'inject/bridge.js'), 'utf8');
  const automationCode = fs.readFileSync(path.join(__dirname, 'inject/automation.js'), 'utf8');

  mainWindow.webContents.executeJavaScript(bridgeCode).catch(() => {});
  mainWindow.webContents.executeJavaScript(automationCode).catch(() => {});
}

function createPanelWindow() {
  panelWindow = new BrowserWindow({
    width: 420,
    height: 720,
    x: 50,
    y: 50,
    title: 'BOSS海投助手 - 控制面板',
    icon: path.join(__dirname, 'renderer/assets/icon.ico'),
    alwaysOnTop: true,
    resizable: true,
    minimizable: true,
    maximizable: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload/panel-preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    }
  });

  panelWindow.loadFile('renderer/panel/index.html');
  panelWindow.setMenuBarVisibility(false);

  panelWindow.on('closed', () => {
    panelWindow = null;
  });
}

function createTray() {
  const iconPath = path.join(__dirname, 'renderer/assets/icon.png');
  const icon = nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 });
  tray = new Tray(icon);

  const contextMenu = Menu.buildFromTemplate([
    { label: '显示控制面板', click: () => { if (panelWindow) panelWindow.show(); else createPanelWindow(); } },
    { label: '显示浏览器', click: () => { if (mainWindow) mainWindow.show(); else createMainWindow(); } },
    { type: 'separator' },
    { label: '退出', click: () => { tray = null; app.quit(); } }
  ]);

  tray.setToolTip('BOSS海投助手');
  tray.setContextMenu(contextMenu);
  tray.on('double-click', () => {
    if (panelWindow) panelWindow.show();
  });
}

// ==================== IPC Handlers ====================

// Settings
ipcMain.handle('settings:get', () => store.store);

ipcMain.handle('settings:set', (event, key, value) => {
  store.set(key, value);
  if (mainWindow) {
    mainWindow.webContents.send('settings:changed', { key, value });
  }
  return true;
});

ipcMain.handle('settings:setBatch', (event, obj) => {
  for (const [key, value] of Object.entries(obj)) {
    store.set(key, value);
  }
  if (mainWindow) {
    mainWindow.webContents.send('settings:batchChanged', obj);
  }
  return true;
});

// Automation control - route from panel to webview
ipcMain.on('automation:start', (event, config) => {
  if (mainWindow) {
    mainWindow.webContents.send('automation:start', config);
  }
});

ipcMain.on('automation:stop', () => {
  if (mainWindow) {
    mainWindow.webContents.send('automation:stop');
  }
});

// Logs - route from webview to panel
ipcMain.on('automation:log', (event, message) => {
  if (panelWindow) {
    panelWindow.webContents.send('automation:log', message);
  }
});

// Status updates - route from webview to panel
ipcMain.on('automation:status', (event, status) => {
  if (panelWindow) {
    panelWindow.webContents.send('automation:status', status);
  }
});

// Network proxy for API calls (bypasses CORS)
ipcMain.handle('net:fetch', async (event, url, options = {}) => {
  try {
    const fetchOptions = {
      method: options.method || 'GET',
      headers: options.headers || {},
    };
    if (options.body) {
      fetchOptions.body = options.body;
    }

    const response = await net.fetch(url, fetchOptions);
    const text = await response.text();

    return {
      ok: response.ok,
      status: response.status,
      text,
    };
  } catch (error) {
    return {
      ok: false,
      status: 0,
      text: JSON.stringify({ error: error.message }),
    };
  }
});

// Activation
ipcMain.handle('activation:verify', async (event, cardKey) => {
  try {
    const apiUrl = `https://jasun.xyz/api/public/card-keys/verify/${cardKey}`;
    const response = await net.fetch(apiUrl, {
      headers: { 'Content-Type': 'application/json' }
    });
    const text = await response.text();
    const data = JSON.parse(text);

    if (data.code === 200 && data.message === 'success') {
      store.set('activationStatus', true);
      store.set('activationDate', new Date().toISOString());
      store.set('cardKey', cardKey);
      return { success: true };
    }
    return { success: false, message: data.message || '激活卡密无效' };
  } catch (error) {
    return { success: false, message: error.message };
  }
});

// ==================== App Lifecycle ====================

app.whenReady().then(() => {
  createMainWindow();
  createPanelWindow();
  createTray();

  // Remove menu bar from main window
  mainWindow.setMenuBarVisibility(false);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (!tray) app.quit();
  }
});

app.on('activate', () => {
  if (!mainWindow) createMainWindow();
  if (!panelWindow) createPanelWindow();
});

app.on('before-quit', () => {
  tray = null;
});
