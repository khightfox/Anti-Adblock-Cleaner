/**
 * Anti-Adblock Cleaner 2.0 - Popup Controller
 * Mengawal interaksi pengguna pada popup dan menyelaras tetapan dengan content script.
 */

document.addEventListener('DOMContentLoaded', () => {
  const masterToggle = document.getElementById('masterToggle');
  const diagnosticToggle = document.getElementById('diagnosticToggle');
  const statusBadge = document.getElementById('statusBadge');
  const statusText = document.getElementById('statusText');
  const siteDomain = document.getElementById('siteDomain');
  const hiddenCount = document.getElementById('hiddenCount');
  const playerStatus = document.getElementById('playerStatus');
  const btnScanNow = document.getElementById('btnScanNow');
  const btnViewLogs = document.getElementById('btnViewLogs');
  const logsSection = document.getElementById('logsSection');
  const logsDisplay = document.getElementById('logsDisplay');
  const btnClearLogs = document.getElementById('btnClearLogs');

  let activeTabId = null;

  // 1. Dapatkan Tab Semasa
  if (typeof chrome !== 'undefined' && chrome.tabs && chrome.tabs.query) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs && tabs[0]) {
        activeTabId = tabs[0].id;
        try {
          const url = new URL(tabs[0].url);
          siteDomain.textContent = url.hostname;

          if (url.hostname.includes('kurakura21.net')) {
            siteDomain.style.color = '#34d399';
          } else {
            siteDomain.style.color = '#94a3b8';
          }
        } catch (e) {
          siteDomain.textContent = 'Bukan laman web standard';
        }
        queryTabStatus();
      }
    });
  }

  // 2. Baca Tetapan Tersimpan
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['enabled', 'diagnosticMode'], (data) => {
      const enabled = data.enabled ?? true;
      const diagnosticMode = data.diagnosticMode ?? false;

      masterToggle.checked = enabled;
      diagnosticToggle.checked = diagnosticMode;
      updateStatusBadge(enabled);
    });
  }

  // 3. Kemas kini Lencana Status (Aktif / Dimatikan)
  function updateStatusBadge(enabled) {
    if (enabled) {
      statusBadge.className = 'status-badge status-active';
      statusText.textContent = 'AKTIF';
    } else {
      statusBadge.className = 'status-badge status-disabled';
      statusText.textContent = 'MATI';
    }
  }

  // 4. Tanya status content script pada tab aktif
  function queryTabStatus() {
    if (!activeTabId) return;

    chrome.tabs.sendMessage(activeTabId, { type: 'GET_CONTENT_DIAGNOSTICS' }, (response) => {
      if (chrome.runtime.lastError) {
        // Content script mungkin belum dimuat pada tab ini
        playerStatus.textContent = 'Tidak Berkenaan';
        return;
      }
      if (response && response.state) {
        hiddenCount.textContent = response.state.hiddenElementsCount ?? 0;
        playerStatus.textContent = 'Terpelihara';
        playerStatus.style.color = '#34d399';
      }
    });
  }

  // 5. Suis Utama (Master ON/OFF Toggle)
  masterToggle.addEventListener('change', () => {
    const isEnabled = masterToggle.checked;
    updateStatusBadge(isEnabled);

    // Simpan ke storage
    chrome.storage.local.set({ enabled: isEnabled }, () => {
      // Hantar mesej ke tab aktif
      if (activeTabId) {
        chrome.tabs.sendMessage(activeTabId, {
          type: 'SET_SETTINGS',
          settings: { enabled: isEnabled }
        }, () => {
          if (chrome.runtime.lastError) {
            // Abaikan jika content script tiada
          }
        });
      }
    });
  });

  // 6. Suis Mod Diagnostik
  diagnosticToggle.addEventListener('change', () => {
    const isDiag = diagnosticToggle.checked;

    chrome.storage.local.set({ diagnosticMode: isDiag }, () => {
      if (activeTabId) {
        chrome.tabs.sendMessage(activeTabId, {
          type: 'SET_SETTINGS',
          settings: { diagnosticMode: isDiag }
        }, () => {
          if (chrome.runtime.lastError) {}
        });
      }
    });
  });

  // 7. Butang "Imbas & Bersihkan Sekarang"
  btnScanNow.addEventListener('click', () => {
    if (!activeTabId) return;

    btnScanNow.disabled = true;
    btnScanNow.innerHTML = 'Sedang Mengimbas...';

    chrome.tabs.sendMessage(activeTabId, { type: 'TRIGGER_MANUAL_SCAN' }, (res) => {
      setTimeout(() => {
        btnScanNow.disabled = false;
        btnScanNow.innerHTML = `
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
            <path d="M3 3v5h5"/>
            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
            <path d="M16 21h5v-5"/>
          </svg> Imbas & Bersihkan Sekarang
        `;

        if (chrome.runtime.lastError) {
          alert('Tidak dapat mengimbas halaman ini (mungkin bukan laman web disokong atau halaman sistem).');
          return;
        }

        if (res && res.success) {
          hiddenCount.textContent = res.hiddenCount ?? 0;
          playerStatus.textContent = 'Terpelihara';
          playerStatus.style.color = '#34d399';
        }
      }, 400);
    });
  });

  // 8. Papar / Sembunyi Log Diagnostik
  btnViewLogs.addEventListener('click', () => {
    if (logsSection.style.display === 'none') {
      logsSection.style.display = 'flex';
      btnViewLogs.innerHTML = 'Tutup Log Diagnostik';
      loadLogs();
    } else {
      logsSection.style.display = 'none';
      btnViewLogs.innerHTML = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
          <polyline points="14 2 14 8 20 8"/>
          <line x1="16" y1="13" x2="8" y2="13"/>
          <line x1="16" y1="17" x2="8" y2="17"/>
        </svg> Papar Log Diagnostik
      `;
    }
  });

  function loadLogs() {
    chrome.runtime.sendMessage({ type: 'GET_DIAGNOSTIC_LOGS' }, (response) => {
      if (response && response.logs && response.logs.length > 0) {
        logsDisplay.textContent = JSON.stringify(response.logs, null, 2);
      } else {
        logsDisplay.textContent = 'Tiada data log tersimpan. Aktifkan Mod Diagnostik dan buka laman kurakura21.net untuk merekod.';
      }
    });
  }

  // 9. Kosongkan Log
  btnClearLogs.addEventListener('click', () => {
    chrome.runtime.sendMessage({ type: 'CLEAR_DIAGNOSTIC_LOGS' }, () => {
      logsDisplay.textContent = 'Log berjaya dikosongkan.';
    });
  });
});
