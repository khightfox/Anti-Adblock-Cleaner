/**
 * Anti-Adblock Cleaner 2.0 - Background Service Worker
 * Mengurus tetapan lalai (status ON/OFF, Mod Diagnostik) dan komunikasi antara komponen.
 */

const DEFAULT_SETTINGS = {
  enabled: true,
  diagnosticMode: false,
  logs: []
};

// Pasang nilai lalai semasa pemasangan atau kemas kini pelanjutan
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['enabled', 'diagnosticMode'], (result) => {
    const update = {};
    if (typeof result.enabled === 'undefined') {
      update.enabled = DEFAULT_SETTINGS.enabled;
    }
    if (typeof result.diagnosticMode === 'undefined') {
      update.diagnosticMode = DEFAULT_SETTINGS.diagnosticMode;
    }
    if (Object.keys(update).length > 0) {
      chrome.storage.local.set(update);
    }
  });
  console.log('[Anti-Adblock Cleaner 2.0] Service Worker dipasang dengan jayanya.');
});

// Pengendali mesej daripada popup atau content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'GET_STATUS') {
    chrome.storage.local.get(['enabled', 'diagnosticMode'], (data) => {
      sendResponse({
        enabled: data.enabled ?? true,
        diagnosticMode: data.diagnosticMode ?? false
      });
    });
    return true; // Asynchronous response
  }

  if (message.type === 'SET_ENABLED') {
    chrome.storage.local.set({ enabled: Boolean(message.value) }, () => {
      sendResponse({ success: true, enabled: Boolean(message.value) });
    });
    return true;
  }

  if (message.type === 'SET_DIAGNOSTIC_MODE') {
    chrome.storage.local.set({ diagnosticMode: Boolean(message.value) }, () => {
      sendResponse({ success: true, diagnosticMode: Boolean(message.value) });
    });
    return true;
  }

  if (message.type === 'STORE_DIAGNOSTIC_LOG') {
    chrome.storage.local.get(['diagnosticLogs'], (data) => {
      const logs = data.diagnosticLogs || [];
      logs.unshift({
        timestamp: new Date().toISOString(),
        url: sender.tab ? sender.tab.url : 'unknown',
        details: message.details
      });
      // Hadkan log kepada 50 entri terkini untuk mengelakkan pembaziran memori
      const trimmedLogs = logs.slice(0, 50);
      chrome.storage.local.set({ diagnosticLogs: trimmedLogs }, () => {
        sendResponse({ success: true });
      });
    });
    return true;
  }

  if (message.type === 'GET_DIAGNOSTIC_LOGS') {
    chrome.storage.local.get(['diagnosticLogs'], (data) => {
      sendResponse({ logs: data.diagnosticLogs || [] });
    });
    return true;
  }

  if (message.type === 'CLEAR_DIAGNOSTIC_LOGS') {
    chrome.storage.local.set({ diagnosticLogs: [] }, () => {
      sendResponse({ success: true });
    });
    return true;
  }
});
