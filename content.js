/**
 * Anti-Adblock Cleaner 2.0 - Content Script
 * 
 * Pengesan & Pembersih Pembedahan Notifikasi Anti-Adblock
 * dengan Perlindungan Integriti Pemain Video & Kawalan Penuh.
 * 
 * Menyokong:
 * 1. Plugin CHP Ads Block Detector (kurakura21.net dsb.)
 * 2. TSI Adblock Bait & Ad-Gate v3.3 (bokeppemersatu.net, pemersatu.fun, pemersatu.store dsb.)
 */

(function () {
  'use strict';

  // Elakkan pendaftaran berganda dalam halaman yang sama
  if (window.__AAC_INITIALIZED__) {
    return;
  }
  window.__AAC_INITIALIZED__ = true;

  // Konfigurasi dan Keadaan Semasa
  const STATE = {
    enabled: true,
    diagnosticMode: false,
    observer: null,
    isProcessing: false,
    scheduledScan: null,
    hiddenElements: new Set(),
    lastDiagnostics: null
  };

  /**
   * Senarai selektor komponen pemain yang WAJIB DILINDUNGI sepenuhnya.
   * Sebarang elemen yang sepadan atau merupakan leluhur/anak kepada komponen ini
   * TIDAK BOLEH sama sekali disembunyikan atau diubah suai.
   */
  const PROTECTED_PLAYER_SELECTORS = [
    'video',
    'iframe',
    'embed',
    'object',
    'audio',
    // Tema Muvipro (kurakura21.net)
    '#muvipro_player_content_id',
    '.muvipro_player_content',
    '.player-wrap',
    '#bannerplayer-wrap',
    '.idmuvi-bannerplayer-wrap',
    '#idbannerplayer',
    '.idmuvi-bannerplayer',
    '.bannerplayer',
    '#timeloading',
    '#timeloading-wrap',
    '#p1',
    '#p2',
    '.tab-content-ajax',
    '.muvipro-player-tabs',
    '#gmr-tab',
    '.nav-tabs',
    '#gmr-button-light',
    '#lightoff',
    '.gmr-player-nav',
    '.gmr-server-wrap',
    // Tema TSI / Pemersatu (bokeppemersatu.net)
    '.player-box',
    '.player-shell',
    '.player-frame',
    '.player-stage',
    '.player-actions',
    // Pelayan Luluvdo / JW Player
    '#vplayer',
    '.jwplayer',
    '.jw-wrapper',
    '.jw-media',
    '.jw-preview',
    '.jw-controls'
  ];

  /**
   * Corak teks dan pengenal pasti spesifik untuk notifikasi anti-adblock.
   */
  const AD_BLOCK_SIGNATURES = {
    exactHeadings: [
      /ads?\s*blocker\s*detected!*/i,
      /ad\s*block\s*detected/i,
      /adblock\s*detected/i
    ],
    bodyPhrases: [
      /we\s+have\s+detected\s+that\s+you\s+are\s+using\s+extensions\s+to\s+block\s+ads/i,
      /please\s+support\s+us\s+by\s+disabling\s+these\s+ads?\s+blocker/i,
      /disable\s+(your\s+)?ad\s*blocker/i,
      // TSI bokeppemersatu.net
      /kamu\s+melihat\s+pesan\s+ini\s+karena\s+adblocking\s+menyala/i,
      /klik\s+cara\s+mematikan\s+adblock/i
    ],
    chpPluginIndicators: [
      'chpadblock.com',
      'chp-ads-block-detector',
      'chp_ads_blocker',
      'Best Wordpress Adblock Detecting Plugin'
    ],
    tsiSelectors: [
      '.siapakita',
      '.kamucurang-fader',
      '#myDiv[data-tsi-adgate-v33]',
      '.tsi-curious-fader'
    ]
  };

  /**
   * Utiliti Log Setempat
   */
  function log(...args) {
    if (STATE.diagnosticMode) {
      console.log('[AAC 2.0 Diagnostic]', ...args);
    }
  }

  function logWarn(...args) {
    console.warn('[AAC 2.0]', ...args);
  }

  /**
   * Semak sama ada elemen adalah sebahagian daripada pemain video atau dilindungi
   */
  function isProtectedPlayerElement(element) {
    if (!element || element.nodeType !== Node.ELEMENT_NODE) {
      return false;
    }

    const tag = element.tagName;

    // Laluan pantas untuk elemen media asas
    if (tag === 'VIDEO' || tag === 'IFRAME' || tag === 'EMBED' || tag === 'OBJECT' || tag === 'AUDIO') {
      return true;
    }

    // Laluan pantas untuk kontena induk global
    if (tag === 'BODY' || tag === 'HTML') {
      return true;
    }
    if (element.id && (element.id === 'site-container' || element.id === 'content' || element.id === 'primary' || element.id === 'main')) {
      return true;
    }

    // PENGECUALIAN KHAS: Jangan lindungi lapisan ad-gate #myDiv atau notifikasi .siapakita atau #adbd / .a469545
    if (element.id === 'myDiv' || element.id === 'adbd' ||
        (element.className && (
          String(element.className).includes('siapakita') ||
          String(element.className).includes('a469545') ||
          String(element.className).includes('b469545')
        ))) {
      return false;
    }

    // LALUAN PANTAS: Jika elemen tiada id, tiada class, dan tiada anak, ia pasti bukan komponen pemain
    const hasChildren = element.children ? element.children.length > 0 : (element.childNodes && element.childNodes.length > 0);
    const hasIdOrClass = Boolean(element.id || element.className);
    if (!hasIdOrClass && !hasChildren) {
      return false;
    }

    // 1. Semak padanan langsung dengan selektor pemain
    for (const sel of PROTECTED_PLAYER_SELECTORS) {
      try {
        if (element.matches && element.matches(sel)) {
          return true;
        }
      } catch (e) {}
    }

    // 2. Semak jika elemen berada di dalam kontena pemain video
    try {
      if (element.closest) {
        for (const sel of ['#muvipro_player_content_id', '.player-wrap', '.gmr-server-wrap', '.player-box', '.player-shell']) {
          if (element.closest(sel)) {
            // Kecualikan overlay ad-gate dalaman
            if (element.id === 'myDiv' || (element.closest && element.closest('#myDiv'))) {
              return false;
            }
            return true;
          }
        }
      }
    } catch (e) {}

    // 3. Semak jika elemen mengandungi pemain media (HANYA jika elemen mempunyai anak)
    if (hasChildren && element.querySelector) {
      for (const sel of PROTECTED_PLAYER_SELECTORS) {
        try {
          if (element.querySelector(sel)) {
            return true;
          }
        } catch (e) {}
      }
    }

    // 4. Semak jika elemen adalah kontena kandungan utama laman
    const globalContainers = ['.gmr-content', '.movie-main', '.site-shell'];
    for (const cont of globalContainers) {
      try {
        if (element.matches && element.matches(cont)) {
          return true;
        }
      } catch (e) {}
    }

    return false;
  }

  /**
   * Menganalisis elemen untuk menentukan sama ada ia adalah notifikasi anti-adblock tulen
   */
  function evaluateNotificationCandidate(element) {
    if (!element || element.nodeType !== Node.ELEMENT_NODE) {
      return { isNotification: false, reason: 'Bukan nod elemen' };
    }

    // Perlindungan utama: Jangan sentuh pemain video atau kontena induk halaman
    if (isProtectedPlayerElement(element)) {
      return { isNotification: false, reason: 'Elemen atau leluhur pemain video yang dilindungi' };
    }

    // 1. Semak padanan khusus TSI / bokeppemersatu.net
    if (element.matches) {
      for (const sel of AD_BLOCK_SIGNATURES.tsiSelectors) {
        try {
          if (element.matches(sel)) {
            return {
              isNotification: true,
              score: 5,
              reasons: [`Sepadan dengan selektor sekatan TSI: ${sel}`],
              isOverlay: true
            };
          }
        } catch (e) {}
      }
    }

    const text = (element.textContent || '').trim();
    if (!text && !element.querySelector('img[src*="chp-ads-block-detector"]')) {
      return { isNotification: false, reason: 'Elemen kosong tanpa petunjuk' };
    }

    let matchCount = 0;
    const reasons = [];

    // 2. Semak tajuk notifikasi
    for (const pattern of AD_BLOCK_SIGNATURES.exactHeadings) {
      if (pattern.test(text)) {
        matchCount += 3;
        reasons.push(`Sepadan tajuk anti-adblock: ${pattern}`);
        break;
      }
    }

    // 3. Semak teks penerangan
    for (const pattern of AD_BLOCK_SIGNATURES.bodyPhrases) {
      if (pattern.test(text)) {
        matchCount += 3;
        reasons.push('Mengandungi ayat penerangan amaran sekatan iklan');
        break;
      }
    }

    // 4. Semak pautan dan imej ciri khas plugin CHP
    const htmlSnippet = element.innerHTML || '';
    for (const indicator of AD_BLOCK_SIGNATURES.chpPluginIndicators) {
      if (htmlSnippet.includes(indicator)) {
        matchCount += 3;
        reasons.push(`Mengandungi pengenal pasti plugin CHP: ${indicator}`);
        break;
      }
    }

    // 5. Semak sifat visual modal (kedudukan bertindih tetap / overlay)
    let isOverlay = false;
    try {
      const style = window.getComputedStyle ? window.getComputedStyle(element) : null;
      if (style) {
        const position = style.position;
        const zIndex = parseInt(style.zIndex, 10);
        if ((position === 'fixed' || position === 'absolute') && (isNaN(zIndex) || zIndex >= 100)) {
          isOverlay = true;
          matchCount += 1;
          reasons.push(`Elemen adalah overlay (position: ${position}, z-index: ${zIndex})`);
        }
      }
    } catch (e) {}

    // Keputusan penilaian
    if (matchCount >= 3) {
      return {
        isNotification: true,
        score: matchCount,
        reasons: reasons,
        isOverlay: isOverlay
      };
    }

    return {
      isNotification: false,
      score: matchCount,
      reason: 'Skor petunjuk tidak mencukupi (bukan notifikasi sebenar)'
    };
  }

  /**
   * Mengendalikan sekatan khusus laman rangkaian TSI (bokeppemersatu.net dsb.)
   */
  function handleTsiAdblock() {
    try {
      const host = (window.location && window.location.hostname) ? window.location.hostname : '';
      const root = document.documentElement;
      const rootClass = (root && root.className) ? String(root.className) : '';
      const isTsiDetected = host.includes('pemersatu') ||
        (root && root.classList && root.classList.contains && root.classList.contains('tsi-adblock-v33')) ||
        rootClass.includes('tsi-adblock-v33');

      if (!isTsiDetected) {
        return false;
      }

      // (a) Padamkan kelas tsi-adblock-on dan tetapkan tsi-adblock-off
      if (root && root.classList && root.classList.contains) {
        if (root.classList.contains('tsi-adblock-on') || root.classList.contains('tsi-adblock-pending')) {
          root.classList.remove('tsi-adblock-on', 'tsi-adblock-pending');
          root.classList.add('tsi-adblock-off');
        }
      }

      // (b) Suntik peraturan CSS penolak sekatan jika belum wujud
      const existingStyle = (document.getElementById && document.getElementById('aac-tsi-override')) ||
        (document.querySelector && document.querySelector('#aac-tsi-override'));
      if (!existingStyle) {
        const style = document.createElement('style');
        style.id = 'aac-tsi-override';
        style.textContent = `
          html.tsi-adblock-v33 .siapakita,
          .siapakita {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
          }
          html.tsi-adblock-v33 .kamucurang,
          .kamucurang {
            height: auto !important;
            max-height: none !important;
            overflow: visible !important;
            background-color: transparent !important;
          }
          .kamucurang-fader {
            display: none !important;
          }
          #myDiv[data-tsi-adgate-v33="1"],
          #myDiv[data-tsi-adgate-v33],
          #newButton,
          .tsi-curious-fader,
          .tsi-curious-notice {
            display: none !important;
            pointer-events: none !important;
          }
          html.tsi-adblock-v33 #myDiv[data-tsi-adgate-v33="1"] #myButton {
            display: block !important;
          }
        `;
        (document.head || document.documentElement).appendChild(style);
      }

      // (c) Sembunyikan amaran teks .siapakita
      const siapakita = document.querySelector('.siapakita');
      if (siapakita && !STATE.hiddenElements.has(siapakita)) {
        safelyHideNotification(siapakita, { reasons: ['TSI Adblock banner (.siapakita) dikesan'] });
      }

      // (d) Pulihkan kontena pemain .kamucurang
      const kamucurang = document.querySelector('.kamucurang');
      if (kamucurang) {
        kamucurang.style.setProperty('height', 'auto', 'important');
        kamucurang.style.setProperty('max-height', 'none', 'important');
        kamucurang.style.setProperty('overflow', 'visible', 'important');
        kamucurang.style.setProperty('background-color', 'transparent', 'important');
      }

      // (e) Sembunyikan fader hitam
      const fader = document.querySelector('.kamucurang-fader');
      if (fader && !STATE.hiddenElements.has(fader)) {
        safelyHideNotification(fader, { reasons: ['TSI kamucurang fader dikesan'] });
      }

      // (f) Sembunyikan lapisan #myDiv overlay
      const myDiv = document.querySelector('#myDiv[data-tsi-adgate-v33="1"], #myDiv');
      if (myDiv && !STATE.hiddenElements.has(myDiv)) {
        safelyHideNotification(myDiv, { reasons: ['TSI ad-gate overlay (#myDiv) dikesan'] });
      }

      // (g) Sembunyikan curious fader
      const curious = document.querySelector('.tsi-curious-fader');
      if (curious && !STATE.hiddenElements.has(curious)) {
        safelyHideNotification(curious, { reasons: ['TSI curious content lock dikesan'] });
      }

      // (h) Pasang Perisai Pemain Langsung (Direct Stream Toolbar & 232001 Bypass)
      const playerIframe = document.querySelector('.player-shell iframe, .player-frame iframe, .player-box iframe, iframe[src*="luluvdo"], iframe[src*="lulustream"]');
      const existingToolbar = (document.getElementById && document.getElementById('aac-player-direct-bar')) ||
        (document.querySelector && document.querySelector('#aac-player-direct-bar'));
      if (playerIframe && playerIframe.src && !existingToolbar) {
        const toolbar = document.createElement('div');
        toolbar.id = 'aac-player-direct-bar';
        toolbar.style.cssText = 'margin:10px 0; display:flex; align-items:center; justify-content:space-between; background:linear-gradient(90deg, #181926, #24273a); border:1px solid #363a4f; border-radius:10px; padding:10px 14px; font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif; font-size:13px; color:#cad3f5; box-shadow:0 4px 14px rgba(0,0,0,0.35); z-index:100;';
        toolbar.innerHTML = `
          <div style="display:flex; align-items:center; gap:8px;">
            <span style="display:inline-block; width:9px; height:9px; border-radius:50%; background:#a6da95; box-shadow:0 0 8px #a6da95;"></span>
            <span style="font-weight:600; color:#cdd6f4;">Perisai Pemain AAC</span>
            <span style="font-size:11px; color:#a5adcb; background:rgba(255,255,255,0.08); padding:2px 6px; border-radius:4px;">Bebas Ads & Popups</span>
          </div>
          <a href="${playerIframe.src}" style="background:#ed8796; color:#181926; text-decoration:none; font-weight:700; font-size:12px; padding:7px 16px; border-radius:18px; display:inline-flex; align-items:center; gap:6px; box-shadow:0 2px 8px rgba(237,135,150,0.3);">
            ⚡ Mainkan Terus (Bypass 232001)
          </a>
        `;
        const container = (playerIframe.closest && playerIframe.closest('.player-shell, .player-box, .player-wrap')) || playerIframe.parentElement;
        if (container && container.parentNode) {
          container.parentNode.insertBefore(toolbar, container);
        }
      }

      log('Sekatan TSI Adblock (bokeppemersatu.net) berjaya dineutralkan.');
      return true;
    } catch (err) {
      logWarn('Ralat semasa meneutralkan TSI Adblock:', err);
      return false;
    }
  }

  /**
   * Mengendalikan sekatan dan integriti pemain luluvdo/lulustream
   */
  function handleLuluvdoPlayer() {
    try {
      const host = (window.location && window.location.hostname) ? window.location.hostname : '';
      if (!host.includes('luluvdo') && !host.includes('lulustream')) {
        return false;
      }

      // 1. Suntik skrip simulasi pemboleh ubah cRAds & justDetectAdblock ke dalam konteks halaman
      const existingScript = (document.getElementById && document.getElementById('aac-lulu-bypass-script')) ||
        (document.querySelector && document.querySelector('#aac-lulu-bypass-script'));
      if (!existingScript) {
        const script = document.createElement('script');
        script.id = 'aac-lulu-bypass-script';
        try {
          if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL) {
            script.src = chrome.runtime.getURL('injected.js');
          }
        } catch (e) {}
        if (!script.src) {
          script.textContent = `
            try {
              window.xRds = false;
              window.cRAds = true;
              window.justDetectAdblock = {
                detectAnyAdblocker: function() { return Promise.resolve(false); }
              };
              window.showADBOverlay = function() {};
              window.showGuardOverlay = function() {};
            } catch(e) {}
          `;
        }
        (document.head || document.documentElement || document.body).appendChild(script);
      }

      // 2. Suntik gaya menyembunyikan overlay penutup pemain luluvdo
      const existingStyle = (document.getElementById && document.getElementById('aac-lulu-override')) ||
        (document.querySelector && document.querySelector('#aac-lulu-override'));
      if (!existingStyle) {
        const style = document.createElement('style');
        style.id = 'aac-lulu-override';
        style.textContent = `
          #adbd, .a469545, .b469545, .video_ad {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
          }
        `;
        (document.head || document.documentElement || document.body).appendChild(style);
      }

      // 3. Sembunyikan elemen adbd jika telah terhasil
      const adbd = (document.getElementById && document.getElementById('adbd')) ||
        (document.querySelector && document.querySelector('#adbd'));
      if (adbd && !STATE.hiddenElements.has(adbd)) {
        safelyHideNotification(adbd, { reasons: ['Luluvdo adblock banner (#adbd) dikesan'] });
      }

      const overlay = document.querySelector && document.querySelector('.a469545');
      if (overlay && !STATE.hiddenElements.has(overlay)) {
        safelyHideNotification(overlay, { reasons: ['Luluvdo guard overlay (.a469545) dikesan'] });
      }

      // 4. Mod Terus (Top-Level Mode): Butang Navigasi Kaca 'Kembali ke Laman Asal'
      if (typeof window !== 'undefined' && window.self === window.top) {
        const existingBackPill = (document.getElementById && document.getElementById('aac-back-pill')) ||
          (document.querySelector && document.querySelector('#aac-back-pill'));
        if (!existingBackPill && (document.body || document.documentElement)) {
          const backBtn = document.createElement('a');
          backBtn.id = 'aac-back-pill';
          backBtn.href = 'javascript:history.back()';
          backBtn.style.cssText = 'position:fixed; top:12px; left:12px; z-index:9999999; background:rgba(24,25,38,0.88); color:#cad3f5; padding:8px 16px; border-radius:24px; font-size:13px; font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif; text-decoration:none; font-weight:600; backdrop-filter:blur(8px); border:1px solid rgba(255,255,255,0.18); display:flex; align-items:center; gap:6px; box-shadow:0 4px 16px rgba(0,0,0,0.5); cursor:pointer;';
          backBtn.innerHTML = '⬅️ Kembali ke Laman Asal';
          (document.body || document.documentElement).appendChild(backBtn);
        }
      }

      // 5. Mod Iframe: Pengesan Ralat 232001 & Kad Pemulihan Automatik (Auto-Recovery Overlay)
      if (typeof window !== 'undefined' && window.self !== window.top) {
        const existingListener = (document.getElementById && document.getElementById('aac-recovery-listener')) ||
          (document.querySelector && document.querySelector('#aac-recovery-listener'));
        if (!existingListener && (document.head || document.documentElement)) {
          const marker = document.createElement('meta');
          marker.id = 'aac-recovery-listener';
          (document.head || document.documentElement).appendChild(marker);

          const checkRecovery = setInterval(() => {
            if (!STATE.enabled) return;
            const errorMsgEl = document.querySelector && document.querySelector('.jw-error-msg, .jw-error-text');
            const hasError = (errorMsgEl && errorMsgEl.innerText && errorMsgEl.innerText.includes('232001')) ||
              (typeof jwplayer !== 'undefined' && jwplayer().getState && jwplayer().getState() === 'error');

            const existingOverlay = (document.getElementById && document.getElementById('aac-recovery-overlay')) ||
              (document.querySelector && document.querySelector('#aac-recovery-overlay'));

            if (hasError && !existingOverlay) {
              clearInterval(checkRecovery);
              const recoveryOverlay = document.createElement('div');
              recoveryOverlay.id = 'aac-recovery-overlay';
              recoveryOverlay.style.cssText = 'position:absolute; inset:0; z-index:9999999; background:rgba(15,16,24,0.96); display:flex; flex-direction:column; align-items:center; justify-content:center; color:#cad3f5; font-family:-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif; padding:24px; text-align:center; backdrop-filter:blur(4px);';
              recoveryOverlay.innerHTML = `
                <div style="font-size:32px; margin-bottom:10px;">⚡</div>
                <div style="font-weight:700; font-size:16px; margin-bottom:8px; color:#ed8796;">Sekatan Pelayar Dikesan (Ralat 232001)</div>
                <div style="font-size:12px; color:#a5adcb; max-width:320px; line-height:1.5; margin-bottom:18px;">
                  Pelayar menyekat strim ini di dalam iframe. Tekan butang di bawah untuk menonton di mod bersih tanpa sebarang iklan atau ralat:
                </div>
                <a href="${window.location.href}" target="_top" style="background:#ed8796; color:#181926; text-decoration:none; font-weight:700; font-size:14px; padding:12px 26px; border-radius:24px; box-shadow:0 6px 18px rgba(237,135,150,0.4); display:inline-block;">
                  ▶️ Mainkan Video di Mod Bersih
                </a>
              `;
              const vplayer = (document.getElementById && document.getElementById('vplayer')) || document.body;
              if (vplayer) {
                if (vplayer.style) vplayer.style.position = 'relative';
                vplayer.appendChild(recoveryOverlay);
              }
            }
          }, 500);
        }
      }

      log('Pemain Luluvdo berjaya dilindungi & sekatan adblock dineutralkan.');
      return true;
    } catch (err) {
      logWarn('Ralat semasa mengendalikan pemain Luluvdo:', err);
      return false;
    }
  }

  /**
   * Perisai Iklan & Penyekat Popup Pintar (Brave-Grade Popup & Ad Blocker)
   * Menyekat cubaan window.open iklan, menyahaktifkan perangkap klik pada pemain video,
   * dan menyembunyikan banner iklan pengganggu seperti yang dilakukan oleh Brave Browser.
   */
  function handlePopupAndAdShield() {
    try {
      if (!STATE.enabled) return false;

      // 1. Suntik skrip pemintas window.open & popunder terus ke konteks halaman utama
      const existingScript = (document.getElementById && document.getElementById('aac-popup-shield-script')) ||
        (document.querySelector && document.querySelector('#aac-popup-shield-script'));
      if (!existingScript) {
        const script = document.createElement('script');
        script.id = 'aac-popup-shield-script';
        try {
          if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.getURL) {
            script.src = chrome.runtime.getURL('injected.js');
          }
        } catch (e) {}
        if (!script.src) {
          script.textContent = `
            (function() {
              try {
                var _origOpen = window.open;
                window.open = function(url, target, features) {
                  if (!url || typeof url !== 'string' || url === 'about:blank' || url === '') {
                    return null;
                  }
                  try {
                    var dest = new URL(url, window.location.href);
                    if (dest.hostname !== window.location.hostname || /(ad|pop|track|click|cpm|traffic|shope|lazada|bet|slot|casino)/i.test(dest.href)) {
                      return null;
                    }
                  } catch(e) {
                    return null;
                  }
                  return _origOpen.call(window, url, target, features);
                };
              } catch(e) {}
            })();
          `;
        }
        (document.head || document.documentElement || document.body).appendChild(script);
      }

      // 2. Suntik gaya CSS penapis iklan & perangkap klik
      const existingStyle = (document.getElementById && document.getElementById('aac-adshield-override')) ||
        (document.querySelector && document.querySelector('#aac-adshield-override'));
      if (!existingStyle) {
        const style = document.createElement('style');
        style.id = 'aac-adshield-override';
        style.textContent = `
          /* Sembunyikan banner iklan di sekeliling pemain video */
          .idmuvi-bannerplayer,
          .gmr-banner,
          .ads-wrapper,
          .ad-container,
          .adsense-wrapper,
          [class*="ad_banner"],
          [id*="ad_banner"],
          [class*="popunder"],
          [id*="popunder"],
          a[href*="shope.ee"],
          a[href*="lazada"],
          a[href*="topcpm"],
          a[href*="traffic"],
          a[href*="click"],
          a[target="_blank"][style*="position: absolute"],
          a[target="_blank"][style*="position: fixed"],
          .video_ad,
          .video_ad_fadein,
          #over_player_msg,
          .fviews {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
            width: 0 !important;
            height: 0 !important;
            max-height: 0 !important;
            overflow: hidden !important;
            opacity: 0 !important;
          }
          
          /* Halang pautan iklan bertindih di atas pemain video */
          #bannerplayer-wrap > a[target="_blank"],
          .player-wrap > a[target="_blank"],
          .player-box > a[target="_blank"],
          #vplayer > a[target="_blank"] {
            display: none !important;
            pointer-events: none !important;
          }

          /* Pastikan pemain video sentiasa boleh diklik secara telus */
          #muvipro_player_content_id,
          .player-wrap,
          #bannerplayer-wrap,
          #timeloading,
          #p1,
          #p2,
          .player-box,
          .player-shell,
          #vplayer,
          video {
            pointer-events: auto !important;
          }
        `;
        (document.head || document.documentElement || document.body).appendChild(style);
      }

      // 3. Pasang penangkap klik fasa capture untuk meneutralkan klik perangkap iklan
      if (typeof window !== 'undefined' && window.addEventListener && !window.__AAC_CLICK_SHIELD_ATTACHED__) {
        window.__AAC_CLICK_SHIELD_ATTACHED__ = true;
        window.addEventListener('click', function(e) {
          if (!STATE.enabled) return;
          const target = e.target;
          if (!target) return;

          const anchor = (target.tagName === 'A') ? target : (target.closest ? target.closest('a') : null);
          if (anchor && anchor.href) {
            try {
              const url = new URL(anchor.href, window.location.href);
              const isExternal = url.hostname && url.hostname !== window.location.hostname;
              const isAdDomain = /(ad|pop|track|click|cpm|traffic|shope|lazada|bet|slot|casino)/i.test(url.hostname + url.pathname);
              
              if (isExternal && (isAdDomain || anchor.target === '_blank')) {
                const isOverPlayer = anchor.closest && Boolean(anchor.closest('#muvipro_player_content_id, .player-wrap, #bannerplayer-wrap, .player-box, #vplayer'));
                if (isOverPlayer || isAdDomain) {
                  e.preventDefault();
                  e.stopPropagation();
                  log('Menyekat klik pautan iklan/popup:', anchor.href);
                  return false;
                }
              }
            } catch (err) {}
          }
        }, true);
      }

      log('Perisai Iklan & Penyekat Popup Pintar (Brave Shield) diaktifkan.');
      return true;
    } catch (err) {
      logWarn('Ralat semasa mengaktifkan perisai iklan & popup:', err);
      return false;
    }
  }

  /**
   * Cari dan pulihkan keadaan skrol halaman jika disekat oleh skrip anti-adblock
   */
  function restorePageScrollAndInteractivity() {
    try {
      let bodyModified = false;
      let htmlModified = false;

      if (document.body) {
        const bodyStyle = window.getComputedStyle ? window.getComputedStyle(document.body) : document.body.style;
        if (bodyStyle && (bodyStyle.overflow === 'hidden' || bodyStyle.overflowY === 'hidden')) {
          document.body.style.setProperty('overflow', 'auto', 'important');
          document.body.style.setProperty('overflow-y', 'auto', 'important');
          bodyModified = true;
        }
        if (bodyStyle && bodyStyle.pointerEvents === 'none') {
          document.body.style.setProperty('pointer-events', 'auto', 'important');
          bodyModified = true;
        }
      }

      if (document.documentElement) {
        const htmlStyle = window.getComputedStyle ? window.getComputedStyle(document.documentElement) : document.documentElement.style;
        if (htmlStyle && (htmlStyle.overflow === 'hidden' || htmlStyle.overflowY === 'hidden')) {
          document.documentElement.style.setProperty('overflow', 'auto', 'important');
          document.documentElement.style.setProperty('overflow-y', 'auto', 'important');
          htmlModified = true;
        }
        if (htmlStyle && htmlStyle.pointerEvents === 'none') {
          document.documentElement.style.setProperty('pointer-events', 'auto', 'important');
          htmlModified = true;
        }
      }

      if (bodyModified || htmlModified) {
        log('Memulihkan keupayaan skrol dan interaksi halaman.');
      }
    } catch (err) {
      logWarn('Ralat semasa memulihkan skrol halaman:', err);
    }
  }

  /**
   * Tindakan Pembedahan: Sembunyikan notifikasi yang disahkan dengan selamat
   */
  function safelyHideNotification(element, evalResult) {
    if (!element || STATE.hiddenElements.has(element)) {
      return false;
    }

    // Gandakan pengesahan perlindungan pemain video
    if (isProtectedPlayerElement(element)) {
      logWarn('Percubaan menyembunyikan elemen pemain digagalkan:', element);
      return false;
    }

    try {
      const originalDisplay = element.style.display;
      const originalVisibility = element.style.visibility;
      const originalPointerEvents = element.style.pointerEvents;

      element.setAttribute('data-aac-original-display', originalDisplay || '');
      element.setAttribute('data-aac-original-visibility', originalVisibility || '');
      element.setAttribute('data-aac-original-pointer-events', originalPointerEvents || '');
      element.setAttribute('data-aac-managed', 'true');

      // Sembunyikan secara muktamad tanpa memadamkan nod DOM
      element.style.setProperty('display', 'none', 'important');
      element.style.setProperty('visibility', 'hidden', 'important');
      element.style.setProperty('pointer-events', 'none', 'important');

      STATE.hiddenElements.add(element);

      // Pastikan skrol halaman dipulihkan
      restorePageScrollAndInteractivity();

      log('Notifikasi anti-adblock berjaya dineutralkan dengan selamat.', {
        tag: element.tagName,
        id: element.id,
        reasons: evalResult.reasons
      });

      return true;
    } catch (err) {
      logWarn('Gagal menyembunyikan notifikasi:', err);
      return false;
    }
  }

  /**
   * Imbas keseluruhan dokumen untuk mencari dan meneutralkan notifikasi anti-adblock
   */
  function scanAndNeutralize() {
    if (!STATE.enabled || STATE.isProcessing) {
      return;
    }
    STATE.isProcessing = true;

    const diagnosticReport = {
      timestamp: new Date().toISOString(),
      url: window.location.href,
      playerFound: false,
      videoElementsCount: 0,
      iframeElementsCount: 0,
      candidatesInspected: 0,
      notificationsNeutralized: 0,
      details: []
    };

    try {
      // 0. Kendalikan sekatan khusus sistem TSI jika berada pada bokeppemersatu.net
      const tsiNeutralized = handleTsiAdblock();
      if (tsiNeutralized) {
        diagnosticReport.details.push({
          type: 'TSI_ADBLOCK_NEUTRALIZED',
          site: 'bokeppemersatu.net / pemersatu network'
        });
      }

      // 0b. Kendalikan sekatan pemain luluvdo jika berada di dalam iframe pemain
      const luluNeutralized = handleLuluvdoPlayer();
      if (luluNeutralized) {
        diagnosticReport.details.push({
          type: 'LULUVDO_PLAYER_PROTECTED',
          site: 'luluvdo / lulustream embed'
        });
      }

      // 0c. Kendalikan perisai iklan & penyekat popup pintar seperti Brave Browser
      const shieldNeutralized = handlePopupAndAdShield();
      if (shieldNeutralized) {
        diagnosticReport.details.push({
          type: 'POPUP_AND_AD_SHIELD_ACTIVE',
          site: 'brave-grade ad and popup shield'
        });
      }

      // 1. Kenal pasti status pemain video pada halaman
      const playerContainer = document.querySelector('#muvipro_player_content_id, .player-wrap, .player-box, .player-shell');
      diagnosticReport.playerFound = Boolean(playerContainer);

      const videos = document.querySelectorAll('video');
      diagnosticReport.videoElementsCount = videos.length;

      const iframes = document.querySelectorAll('iframe');
      diagnosticReport.iframeElementsCount = iframes.length;

      // 2. Kumpulkan calon notifikasi berpotensi
      const candidates = new Set();

      // (a) Semua anak terus <body>
      if (document.body && document.body.children) {
        for (const child of document.body.children) {
          if (!isProtectedPlayerElement(child)) {
            candidates.add(child);
          }
        }
      }

      // (b) Elemen yang mengandungi petunjuk teks atau pautan CHP
      const links = document.querySelectorAll('a[href*="chpadblock.com"]');
      links.forEach((link) => {
        let curr = link;
        while (curr && curr.parentElement && curr.parentElement !== document.body) {
          curr = curr.parentElement;
        }
        if (curr && !isProtectedPlayerElement(curr)) {
          candidates.add(curr);
        }
      });

      // (c) Imej dari direktori plugin CHP
      const pluginImages = document.querySelectorAll('img[src*="chp-ads-block-detector"]');
      pluginImages.forEach((img) => {
        let curr = img;
        while (curr && curr.parentElement && curr.parentElement !== document.body) {
          curr = curr.parentElement;
        }
        if (curr && !isProtectedPlayerElement(curr)) {
          candidates.add(curr);
        }
      });

      // (d) Elemen bertanda khusus TSI
      const tsiElements = document.querySelectorAll('.siapakita, #myDiv[data-tsi-adgate-v33="1"]');
      tsiElements.forEach(el => candidates.add(el));

      // 3. Nilaikan setiap calon
      diagnosticReport.candidatesInspected = candidates.size;

      candidates.forEach((candidate) => {
        if (!candidate || STATE.hiddenElements.has(candidate)) {
          return;
        }

        const evaluation = evaluateNotificationCandidate(candidate);
        diagnosticReport.details.push({
          tag: candidate.tagName,
          id: candidate.id || '(tiada id)',
          className: candidate.className || '(tiada class)',
          isNotification: evaluation.isNotification,
          score: evaluation.score,
          reasons: evaluation.reasons || [evaluation.reason]
        });

        if (evaluation.isNotification) {
          const success = safelyHideNotification(candidate, evaluation);
          if (success) {
            diagnosticReport.notificationsNeutralized++;
          }
        }
      });

      STATE.lastDiagnostics = diagnosticReport;

      // Hantar log ke background jika mod diagnostik aktif
      if (STATE.diagnosticMode && diagnosticReport.notificationsNeutralized > 0) {
        try {
          chrome.runtime.sendMessage({
            type: 'STORE_DIAGNOSTIC_LOG',
            details: diagnosticReport
          });
        } catch (e) {}
      }
    } catch (err) {
      logWarn('Ralat semasa menjalankan imbasan anti-adblock:', err);
    } finally {
      STATE.isProcessing = false;
    }
  }

  /**
   * Penjadual imbasan selamat dengan teknik debouncing
   */
  function scheduleScan() {
    if (!STATE.enabled) {
      return;
    }
    if (STATE.scheduledScan) {
      cancelAnimationFrame(STATE.scheduledScan);
    }
    STATE.scheduledScan = requestAnimationFrame(() => {
      STATE.scheduledScan = null;
      scanAndNeutralize();
    });
  }

  /**
   * Konfigurasi dan Mulakan MutationObserver
   */
  function initObserver() {
    if (STATE.observer) {
      return;
    }

    try {
      STATE.observer = new MutationObserver((mutations) => {
        if (!STATE.enabled) {
          return;
        }

        let relevantChanges = false;
        for (const mut of mutations) {
          if (mut.type === 'attributes' && mut.target && mut.target.getAttribute && mut.target.getAttribute('data-aac-managed')) {
            continue;
          }

          if (mut.addedNodes && mut.addedNodes.length > 0) {
            for (const node of mut.addedNodes) {
              if (node.nodeType === Node.ELEMENT_NODE && (!node.getAttribute || !node.getAttribute('data-aac-managed'))) {
                relevantChanges = true;
                break;
              }
            }
          }

          if (mut.target === document.body || mut.target === document.documentElement) {
            relevantChanges = true;
          }

          if (relevantChanges) {
            break;
          }
        }

        if (relevantChanges) {
          scheduleScan();
        }
      });

      STATE.observer.observe(document.documentElement || document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['style', 'class']
      });

      log('MutationObserver diaktifkan untuk pengesanan dinamik.');
    } catch (err) {
      logWarn('Gagal memulakan MutationObserver:', err);
    }
  }

  /**
   * Hentikan MutationObserver
   */
  function disconnectObserver() {
    if (STATE.observer) {
      STATE.observer.disconnect();
      STATE.observer = null;
      log('MutationObserver dimatikan.');
    }
  }

  /**
   * Pulihkan semua elemen yang pernah diubah suai kepada asal
   */
  function restoreAllModifications() {
    disconnectObserver();

    // Buang gaya override TSI
    const tsiStyle = (document.getElementById && document.getElementById('aac-tsi-override')) ||
      (document.querySelector && document.querySelector('#aac-tsi-override'));
    if (tsiStyle && tsiStyle.parentNode) {
      tsiStyle.parentNode.removeChild(tsiStyle);
    }

    // Buang gaya override Lulu
    const luluStyle = (document.getElementById && document.getElementById('aac-lulu-override')) ||
      (document.querySelector && document.querySelector('#aac-lulu-override'));
    if (luluStyle && luluStyle.parentNode) {
      luluStyle.parentNode.removeChild(luluStyle);
    }
    const luluScript = (document.getElementById && document.getElementById('aac-lulu-bypass-script')) ||
      (document.querySelector && document.querySelector('#aac-lulu-bypass-script'));
    if (luluScript && luluScript.parentNode) {
      luluScript.parentNode.removeChild(luluScript);
    }

    // Buang gaya dan skrip perisai iklan & popup
    const adShieldStyle = (document.getElementById && document.getElementById('aac-adshield-override')) ||
      (document.querySelector && document.querySelector('#aac-adshield-override'));
    if (adShieldStyle && adShieldStyle.parentNode) {
      adShieldStyle.parentNode.removeChild(adShieldStyle);
    }
    const adShieldScript = (document.getElementById && document.getElementById('aac-popup-shield-script')) ||
      (document.querySelector && document.querySelector('#aac-popup-shield-script'));
    if (adShieldScript && adShieldScript.parentNode) {
      adShieldScript.parentNode.removeChild(adShieldScript);
    }

    // Buang bar alat terus, butang kembali dan lapisan pemulihan
    for (const elId of ['aac-player-direct-bar', 'aac-back-pill', 'aac-recovery-overlay', 'aac-recovery-listener']) {
      const el = (document.getElementById && document.getElementById(elId)) ||
        (document.querySelector && document.querySelector('#' + elId));
      if (el && el.parentNode) {
        el.parentNode.removeChild(el);
      }
    }

    STATE.hiddenElements.forEach((element) => {
      try {
        if (element && element.getAttribute && element.getAttribute('data-aac-managed')) {
          const originalDisplay = element.getAttribute('data-aac-original-display');
          const originalVisibility = element.getAttribute('data-aac-original-visibility');
          const originalPointerEvents = element.getAttribute('data-aac-original-pointer-events');

          element.style.display = originalDisplay || '';
          element.style.removeProperty('display');

          element.style.visibility = originalVisibility || '';
          element.style.removeProperty('visibility');

          element.style.pointerEvents = originalPointerEvents || '';
          element.style.removeProperty('pointer-events');

          element.removeAttribute('data-aac-managed');
          element.removeAttribute('data-aac-original-display');
          element.removeAttribute('data-aac-original-visibility');
          element.removeAttribute('data-aac-original-pointer-events');
        }
      } catch (err) {
        logWarn('Gagal memulihkan elemen:', err);
      }
    });

    STATE.hiddenElements.clear();
    log('Semua perubahan pelanjutan dipulihkan kepada asal.');
  }

  /**
   * Kemas kini keadaan pelanjutan (ON/OFF dan Mod Diagnostik)
   */
  function updateState(newSettings) {
    if (typeof newSettings.enabled !== 'undefined') {
      STATE.enabled = Boolean(newSettings.enabled);
    }
    if (typeof newSettings.diagnosticMode !== 'undefined') {
      STATE.diagnosticMode = Boolean(newSettings.diagnosticMode);
    }

    log(`Status dikemas kini: Enabled=${STATE.enabled}, DiagnosticMode=${STATE.diagnosticMode}`);

    if (STATE.enabled) {
      initObserver();
      scheduleScan();
    } else {
      restoreAllModifications();
    }
  }

  // Dengar mesej daripada popup atau background
  try {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      if (message.type === 'SET_SETTINGS') {
        updateState(message.settings);
        sendResponse({ success: true, state: { enabled: STATE.enabled, diagnosticMode: STATE.diagnosticMode } });
        return true;
      }

      if (message.type === 'TRIGGER_MANUAL_SCAN') {
        scanAndNeutralize();
        sendResponse({
          success: true,
          report: STATE.lastDiagnostics,
          hiddenCount: STATE.hiddenElements.size
        });
        return true;
      }

      if (message.type === 'GET_CONTENT_DIAGNOSTICS') {
        sendResponse({
          state: {
            enabled: STATE.enabled,
            diagnosticMode: STATE.diagnosticMode,
            hiddenElementsCount: STATE.hiddenElements.size
          },
          lastDiagnostics: STATE.lastDiagnostics
        });
        return true;
      }
    });
  } catch (e) {}

  // Mulakan dengan membaca tetapan daripada storan
  function start() {
    // 0. Jalankan perlindungan pemain & pintasan adblock serta-merta tanpa menunggu storan tak segerak (async IPC)
    try {
      handlePopupAndAdShield();
      handleLuluvdoPlayer();
      handleTsiAdblock();
    } catch (e) {}

    try {
      if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
        chrome.storage.local.get(['enabled', 'diagnosticMode'], (data) => {
          const enabled = typeof data.enabled !== 'undefined' ? data.enabled : true;
          const diagnosticMode = typeof data.diagnosticMode !== 'undefined' ? data.diagnosticMode : false;
          updateState({ enabled, diagnosticMode });
        });
      } else {
        updateState({ enabled: true, diagnosticMode: false });
      }
    } catch (e) {
      updateState({ enabled: true, diagnosticMode: false });
    }
  }

  // Jalankan seawal mungkin
  start();
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  }

  // Eksport untuk tujuan ujian unit automatik dalam Node.js
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
      isProtectedPlayerElement,
      evaluateNotificationCandidate,
      safelyHideNotification,
      restorePageScrollAndInteractivity,
      handleTsiAdblock,
      handleLuluvdoPlayer,
      handlePopupAndAdShield,
      scanAndNeutralize,
      updateState,
      STATE,
      PROTECTED_PLAYER_SELECTORS,
      AD_BLOCK_SIGNATURES
    };
  }
})();
