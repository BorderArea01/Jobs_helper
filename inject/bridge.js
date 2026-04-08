// Bridge: connects Electron IPC to the automation engine
// This runs inside the zhipin.com page context via executeJavaScript
// electronBridge is exposed by the preload script

(function() {
  if (window.__bossBridgeReady) return;
  window.__bossBridgeReady = true;

  const bridge = window.electronBridge;
  if (!bridge) {
    console.error('[BossHelper] electronBridge not available');
    return;
  }

  // Listen for start command from control panel
  bridge.onStart((config) => {
    if (window.__bossHelper) {
      window.__bossHelper.start(config);
    }
  });

  // Listen for stop command
  bridge.onStop(() => {
    if (window.__bossHelper) {
      window.__bossHelper.stop();
    }
  });

  // Listen for settings changes
  bridge.onSettingsChanged((data) => {
    if (window.__bossHelper) {
      window.__bossHelper.updateSetting(data.key, data.value);
    }
  });

  bridge.onBatchSettingsChanged((data) => {
    if (window.__bossHelper) {
      for (const [key, value] of Object.entries(data)) {
        window.__bossHelper.updateSetting(key, value);
      }
    }
  });

  console.log('[BossHelper] Bridge initialized');
})();
