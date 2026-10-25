/**
 * Anti-Adblock Cleaner 2.0 - Injected Page Script (Brave Shield & Bypass)
 * Dijalankan dalam konteks tetingkap utama halaman (window context)
 * untuk memintas notifikasi anti-adblock dan menyekat cubaan popup iklan.
 */

(function () {
  'use strict';

  try {
    // 1. Pintasan Adblock Pelayan Video (Luluvdo, LuluStream)
    window.xRds = false;
    window.cRAds = true;
    window.justDetectAdblock = {
      detectAnyAdblocker: function () {
        return Promise.resolve(false);
      }
    };
    window.showADBOverlay = function () {};
    window.showGuardOverlay = function () {};

    // 2. Perisai Popup & Popunder Pintar (Brave-Grade Shield)
    var _origOpen = window.open;
    window.open = function (url, target, features) {
      if (!url || typeof url !== 'string' || url === 'about:blank' || url === '') {
        console.log('[AAC Shield] Menyekat cubaan popup blank');
        return null;
      }
      try {
        var dest = new URL(url, window.location.href);
        var isExternal = dest.hostname && dest.hostname !== window.location.hostname;
        var isAdDomain = /(ad|pop|track|click|cpm|traffic|shope|lazada|bet|slot|casino)/i.test(dest.href);
        if (isExternal || isAdDomain) {
          console.log('[AAC Shield] Menyekat cubaan popup iklan:', url);
          return null;
        }
      } catch (e) {
        return null;
      }
      return _origOpen.call(window, url, target, features);
    };

    // 3. Menyekat pautan iklan luaran yang diklik secara automatik oleh skrip
    if (typeof HTMLAnchorElement !== 'undefined' && HTMLAnchorElement.prototype) {
      var _origClick = HTMLAnchorElement.prototype.click;
      HTMLAnchorElement.prototype.click = function () {
        try {
          if (this.href) {
            var dest = new URL(this.href, window.location.href);
            var isExternal = dest.hostname && dest.hostname !== window.location.hostname;
            var isAdDomain = /(ad|pop|track|click|cpm|traffic|shope|lazada|bet|slot|casino)/i.test(dest.href);
            if (isExternal && (this.target === '_blank' || isAdDomain)) {
              console.log('[AAC Shield] Menyekat klik pautan automatik:', this.href);
              return;
            }
          }
        } catch (e) {}
        return _origClick.apply(this, arguments);
      };
    }

    console.log('[AAC Shield] Skrip pintasan & perisai iklan berjaya diaktifkan.');
  } catch (err) {
    console.warn('[AAC Shield] Ralat pengaktifan skrip:', err);
  }
})();
