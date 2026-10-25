/**
 * Anti-Adblock Cleaner 2.0 - Test Suite Komprehensif (12 Ujian Mandatori)
 * Dijalankan menggunakan native test runner Node.js (`node --test`).
 */

const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { createSyntheticEnvironment } = require('./synthetic_dom.js');

describe('Anti-Adblock Cleaner 2.0 — Verification Suite', () => {
  let env;
  let contentModule;

  beforeEach(() => {
    env = createSyntheticEnvironment();
    global.document = env.document;
    global.window = env.window;
    global.chrome = env.chrome;
    global.MutationObserver = env.MockMutationObserver;
    global.Node = { ELEMENT_NODE: 1 };
    global.requestAnimationFrame = env.window.requestAnimationFrame;
    global.cancelAnimationFrame = env.window.cancelAnimationFrame;

    env.MockMutationObserver.instances.length = 0;
    delete require.cache[require.resolve('../content.js')];
    contentModule = require('../content.js');
  });

  // ==========================================
  // Ujian 1: Manifest Validity
  // ==========================================
  test('Test 1: Kesahan manifest.json (Struktur, Medan Wajib & Fail Rujukan)', () => {
    const manifestPath = path.join(__dirname, '..', 'manifest.json');
    assert.ok(fs.existsSync(manifestPath), 'Fail manifest.json mesti wujud');

    const rawData = fs.readFileSync(manifestPath, 'utf8');
    let manifest;
    assert.doesNotThrow(() => {
      manifest = JSON.parse(rawData);
    }, 'manifest.json mestilah JSON yang sah');

    // Medan-medan wajib
    assert.strictEqual(manifest.manifest_version, 3, 'Mesti menggunakan Manifest V3');
    assert.ok(manifest.name, 'Medan name mesti wujud');
    assert.ok(manifest.version, 'Medan version mesti wujud');
    assert.ok(manifest.action && manifest.action.default_popup, 'Action default_popup mesti wujud');

    // Kebenaran minima yang wajar
    assert.ok(Array.isArray(manifest.permissions), 'Permissions mestilah array');
    assert.ok(!manifest.permissions.includes('<all_urls>'), 'Tidak boleh meminta kebenaran berlebihan <all_urls>');
    assert.ok(manifest.permissions.includes('storage'), 'Mesti mempunyai kebenaran storage');

    // Hadkan domain sasaran
    assert.ok(manifest.host_permissions.some(p => p.includes('kurakura21.net')), 'Host permissions mesti mengehadkan domain kurakura21.net');

    // Pastikan semua fail rujukan wujud di cakera
    const popupPath = path.join(__dirname, '..', manifest.action.default_popup);
    assert.ok(fs.existsSync(popupPath), `Fail popup (${manifest.action.default_popup}) mesti wujud`);

    const swPath = path.join(__dirname, '..', manifest.background.service_worker);
    assert.ok(fs.existsSync(swPath), `Fail background script (${manifest.background.service_worker}) mesti wujud`);

    const csPath = path.join(__dirname, '..', manifest.content_scripts[0].js[0]);
    assert.ok(fs.existsSync(csPath), `Fail content script (${manifest.content_scripts[0].js[0]}) mesti wujud`);

    for (const size of ['16', '48', '128']) {
      if (manifest.icons && manifest.icons[size]) {
        const iconPath = path.join(__dirname, '..', manifest.icons[size]);
        assert.ok(fs.existsSync(iconPath), `Ikon bersaiz ${size} (${manifest.icons[size]}) mesti wujud`);
      }
    }
  });

  // ==========================================
  // Ujian 2: Unrelated Page Elements
  // ==========================================
  test('Test 2: Elemen halaman biasa yang mengandungi teks "ad" TIDAK disembunyikan', () => {
    const article = env.document.createElement('article');
    article.className = 'normal-article';

    const heading = env.document.createElement('h2');
    heading.textContent = 'Great Badminton Tournament in Madrid';
    article.appendChild(heading);

    const para = env.document.createElement('p');
    para.textContent = 'The advertiser discussed broad media coverage and advertisement sponsorships.';
    article.appendChild(para);

    env.document.body.appendChild(article);

    const evalResult = contentModule.evaluateNotificationCandidate(article);
    assert.strictEqual(evalResult.isNotification, false, 'Artikel berita biasa tidak boleh dianggap sebagai notifikasi');

    contentModule.scanAndNeutralize();
    assert.notStrictEqual(article.style.display, 'none', 'Artikel biasa tidak boleh disembunyikan');
  });

  // ==========================================
  // Ujian 3: Candidate Notification Identification
  // ==========================================
  test('Test 3: Pengenalpastian notifikasi sebenar berdasarkan ciri khas CHP Ads Blocker', () => {
    const modal = env.document.createElement('div');
    modal.id = 'ukvtcznbmzsmnvkczhnskhjbhns_auiruvrivlhlnzfznqtertmpswt';
    modal.className = 'ukvtcznbmzsmnvkczhnskhjbhns_auiruvrivlhlnzfznqtertmpswt';
    modal.style.position = 'fixed';
    modal.style.zIndex = '9999999999';

    const title = env.document.createElement('h4');
    title.textContent = 'Ads Blocker Detected!!!';
    modal.appendChild(title);

    const desc = env.document.createElement('p');
    desc.textContent = 'We have detected that you are using extensions to block ads. Please support us by disabling these ads blocker.';
    modal.appendChild(desc);

    const chpLink = env.document.createElement('a');
    chpLink.setAttribute('href', 'https://chpadblock.com/');
    chpLink.textContent = 'Powered By CHP Adblock';
    modal.appendChild(chpLink);

    env.document.body.appendChild(modal);

    const evalResult = contentModule.evaluateNotificationCandidate(modal);
    assert.strictEqual(evalResult.isNotification, true, 'Notifikasi CHP Ads Blocker mesti dikesan');
    assert.ok(evalResult.score >= 3, 'Skor penilaian mestilah mencukupi');
    assert.ok(evalResult.reasons.length > 0, 'Alasan pengesanan mesti direkodkan');
  });

  // ==========================================
  // Ujian 4: Player Protection Matrix
  // ==========================================
  test('Test 4: Perlindungan Integriti Pemain Video & Kontena Perkongsiannya', () => {
    // Bina struktur pemain tema muvipro
    const playerContainer = env.document.createElement('div');
    playerContainer.id = 'muvipro_player_content_id';
    playerContainer.className = 'gmr-server-wrap clearfix muvipro_player_content';

    const playerWrap = env.document.createElement('div');
    playerWrap.className = 'clearfix player-wrap';
    playerContainer.appendChild(playerWrap);

    const bannerPlayerWrap = env.document.createElement('div');
    bannerPlayerWrap.id = 'bannerplayer-wrap';
    bannerPlayerWrap.className = 'idmuvi-bannerplayer-wrap';
    playerWrap.appendChild(bannerPlayerWrap);

    const timeLoadingBtn = env.document.createElement('button');
    timeLoadingBtn.id = 'timeloading';
    timeLoadingBtn.textContent = 'Click To Play';
    bannerPlayerWrap.appendChild(timeLoadingBtn);

    const p1Tab = env.document.createElement('div');
    p1Tab.id = 'p1';
    p1Tab.className = 'tab-content-ajax';
    playerWrap.appendChild(p1Tab);

    const videoEl = env.document.createElement('video');
    videoEl.setAttribute('src', 'https://stream.example.com/video.mp4');
    p1Tab.appendChild(videoEl);

    env.document.body.appendChild(playerContainer);

    // Pastikan setiap komponen pemain dilindungi
    assert.strictEqual(contentModule.isProtectedPlayerElement(playerContainer), true);
    assert.strictEqual(contentModule.isProtectedPlayerElement(playerWrap), true);
    assert.strictEqual(contentModule.isProtectedPlayerElement(bannerPlayerWrap), true);
    assert.strictEqual(contentModule.isProtectedPlayerElement(timeLoadingBtn), true);
    assert.strictEqual(contentModule.isProtectedPlayerElement(p1Tab), true);
    assert.strictEqual(contentModule.isProtectedPlayerElement(videoEl), true);

    // Cubaan menyembunyikan kontena pemain mesti digagalkan
    const hideAttempt = contentModule.safelyHideNotification(playerContainer, { reasons: ['Ujian'] });
    assert.strictEqual(hideAttempt, false, 'Pemain video tidak boleh sama sekali disembunyikan!');
    assert.notStrictEqual(playerContainer.style.display, 'none');
  });

  // ==========================================
  // Ujian 5: Dynamic Notification Detection
  // ==========================================
  test('Test 5: Pengesanan notifikasi yang disisipkan secara dinamik oleh skrip', (t, done) => {
    contentModule.updateState({ enabled: true, diagnosticMode: true });

    // Cipta notifikasi dinamik
    const dynamicModal = env.document.createElement('div');
    dynamicModal.id = 'dynamic_adblock_modal';
    dynamicModal.style.position = 'fixed';
    dynamicModal.style.zIndex = '99999';

    const heading = env.document.createElement('h4');
    heading.textContent = 'Ads Blocker Detected!!!';
    dynamicModal.appendChild(heading);

    const chpImg = env.document.createElement('img');
    chpImg.setAttribute('src', 'https://kurakura21.net/wp-content/plugins/chp-ads-block-detector/assets/img/icon.png');
    dynamicModal.appendChild(chpImg);

    env.document.body.appendChild(dynamicModal);

    // Cetuskan MutationObserver
    const observer = env.MockMutationObserver.instances[0];
    assert.ok(observer, 'Observer mesti aktif');

    observer.trigger([
      {
        type: 'childList',
        addedNodes: [dynamicModal],
        target: env.document.body
      }
    ]);

    // Beri masa pemprosesan mikro-task (requestAnimationFrame / setTimeout)
    setTimeout(() => {
      assert.strictEqual(dynamicModal.style.display, 'none', 'Notifikasi dinamik mestilah berjaya disembunyikan');
      done();
    }, 20);
  });

  // ==========================================
  // Ujian 6: Repeated DOM Mutations (No Infinite Loops)
  // ==========================================
  test('Test 6: Mutasi DOM berulang tidak mencetuskan beban infiniti atau ralat', () => {
    contentModule.updateState({ enabled: true });
    const observer = env.MockMutationObserver.instances[0];

    let loopCount = 0;
    for (let i = 0; i < 150; i++) {
      const el = env.document.createElement('div');
      el.className = 'unrelated-comment-item';
      el.textContent = `Comment #${i}`;
      env.document.body.appendChild(el);

      observer.trigger([
        {
          type: 'childList',
          addedNodes: [el],
          target: env.document.body
        }
      ]);
      loopCount++;
    }

    assert.strictEqual(loopCount, 150, '150 mutasi diproses dengan stabil');
    assert.strictEqual(contentModule.STATE.isProcessing, false, 'Keadaan pemprosesan kembali bebas (tiada deadlock)');
  });

  // ==========================================
  // Ujian 7: ON / OFF State Management
  // ==========================================
  test('Test 7: Pengurusan Keadaan ON/OFF & Pemulihan Gaya Asal', () => {
    // Cipta modal notifikasi
    const modal = env.document.createElement('div');
    modal.id = 'test_modal';
    modal.style.position = 'fixed';
    modal.style.zIndex = '99999';

    const h = env.document.createElement('h4');
    h.textContent = 'Ads Blocker Detected!!!';
    modal.appendChild(h);

    const a = env.document.createElement('a');
    a.setAttribute('href', 'https://chpadblock.com/');
    modal.appendChild(a);

    env.document.body.appendChild(modal);

    // 1. Keadaan ON: Imbas dan sembunyikan
    contentModule.updateState({ enabled: true });
    contentModule.scanAndNeutralize();
    assert.strictEqual(modal.style.display, 'none', 'Mesti disembunyikan apabila ON');
    assert.strictEqual(modal.getAttribute('data-aac-managed'), 'true');

    // 2. Keadaan OFF: Mesti memulihkan gaya asal
    contentModule.updateState({ enabled: false });
    assert.strictEqual(modal.style.display, '', 'Gaya asal mesti dipulihkan apabila OFF');
    assert.strictEqual(modal.getAttribute('data-aac-managed'), null, 'Atribut pengurusan dipadamkan');

    // 3. Suis berulang-kali tidak mencipta observer berganda
    contentModule.updateState({ enabled: true });
    contentModule.updateState({ enabled: true });
    contentModule.updateState({ enabled: true });
    assert.strictEqual(env.MockMutationObserver.instances.length, 1, 'Hanya satu observer aktif pada satu masa');
  });

  // ==========================================
  // Ujian 8: Missing Notification Handling
  // ==========================================
  test('Test 8: Pengendalian halaman tanpa notifikasi (Zero Exceptions & Modifikasi)', () => {
    // Halaman bersih tanpa sebarang notifikasi
    assert.doesNotThrow(() => {
      contentModule.scanAndNeutralize();
    }, 'Tiada pengecualian berlaku jika notifikasi tiada');

    assert.strictEqual(contentModule.STATE.hiddenElements.size, 0, 'Tiada elemen disembunyikan');
  });

  // ==========================================
  // Ujian 9: Missing Player Handling
  // ==========================================
  test('Test 9: Pengendalian halaman tanpa pemain video (Diagnostic Mode Stabil)', () => {
    contentModule.updateState({ enabled: true, diagnosticMode: true });

    assert.doesNotThrow(() => {
      contentModule.scanAndNeutralize();
    }, 'Tiada ralat pemain jika halaman tiada pemain video');

    assert.ok(contentModule.STATE.lastDiagnostics, 'Laporan diagnostik tetap dijana dengan selamat');
    assert.strictEqual(contentModule.STATE.lastDiagnostics.playerFound, false);
  });

  // ==========================================
  // Ujian 10: Malformed or Unexpected DOM
  // ==========================================
  test('Test 10: Ketahanan terhadap struktur DOM luar jangka / rosak (Fail-Safe)', () => {
    const brokenNodes = [
      null,
      undefined,
      {},
      { nodeType: 3, textContent: 'Ads Blocker Detected' }, // Text node
      env.document.createElement('custom-unknown-tag')
    ];

    for (const node of brokenNodes) {
      assert.doesNotThrow(() => {
        const res = contentModule.evaluateNotificationCandidate(node);
        assert.strictEqual(res.isNotification, false, 'Elemen yang rosak atau tidak sah ditolak dengan selamat');
      });
    }
  });

  // ==========================================
  // Ujian 11: Cleanup Verification
  // ==========================================
  test('Test 11: Pembersihan menyeluruh semasa mematikan pelanjutan', () => {
    contentModule.updateState({ enabled: true });

    const el = env.document.createElement('div');
    el.id = 'notif_to_clean';
    el.style.position = 'fixed';
    el.style.zIndex = '99999';
    const h = env.document.createElement('h4');
    h.textContent = 'Ads Blocker Detected!!!';
    el.appendChild(h);
    const link = env.document.createElement('a');
    link.setAttribute('href', 'https://chpadblock.com/');
    el.appendChild(link);
    env.document.body.appendChild(el);

    contentModule.scanAndNeutralize();
    assert.strictEqual(contentModule.STATE.hiddenElements.size, 1);

    // Matikan pelanjutan
    contentModule.updateState({ enabled: false });

    assert.strictEqual(contentModule.STATE.hiddenElements.size, 0, 'Senarai elemen diuruskan mesti dikosongkan');
    assert.strictEqual(env.MockMutationObserver.instances.length, 0, 'Observer mesti diputuskan');
    assert.strictEqual(el.getAttribute('data-aac-managed'), null, 'Atribut penanda telah dipadamkan');
  });

  // ==========================================
  // Ujian 12: Performance Benchmark
  // ==========================================
  test('Test 12: Penanda Aras Prestasi (Pemprosesan DOM Pantas & Bounded)', () => {
    contentModule.updateState({ enabled: true });

    // Tambah 250 nod sintetik untuk mensimulasikan halaman artikel besar
    for (let i = 0; i < 250; i++) {
      const p = env.document.createElement('p');
      p.textContent = `Perenggan ke-${i} dengan kandungan artikel standard.`;
      env.document.body.appendChild(p);
    }

    const startTime = Date.now();
    contentModule.scanAndNeutralize();
    const durationMs = Date.now() - startTime;

    assert.ok(durationMs < 50, `Pemprosesan DOM mestilah pantas (< 50ms), masa sebenar: ${durationMs}ms`);
  });

  // ==========================================
  // Ujian 13: TSI Adblock Neutralization (bokeppemersatu.net)
  // ==========================================
  test('Test 13: Peneutralan TSI Adblock v3.3 (bokeppemersatu.net) & Perlindungan Iframe Pemain', () => {
    contentModule.updateState({ enabled: true });

    // Sediakan persekitaran khusus bokeppemersatu.net
    env.window.location.href = 'https://bokeppemersatu.net/koleksi/kompilasi-umay-hijab-cakep-update-18oktober2026/u4d7j04b0gxf';
    env.document.documentElement.className = 'tsi-adblock-v33 tsi-adblock-on';

    // 1. Elemen banner notifikasi .siapakita
    const siapakita = env.document.createElement('div');
    siapakita.className = 'siapakita';
    const alertBox = env.document.createElement('div');
    alertBox.className = 'alert-tsi-danger';
    alertBox.textContent = 'KAMU MELIHAT PESAN INI KARENA ADBLOCKING MENYALA...';
    siapakita.appendChild(alertBox);
    env.document.body.appendChild(siapakita);

    // 2. Kontena terhad .kamucurang dengan fader dan overlay
    const kamucurang = env.document.createElement('div');
    kamucurang.className = 'kamucurang';
    kamucurang.style.height = '110px';
    kamucurang.style.overflow = 'hidden';

    const fader = env.document.createElement('div');
    fader.className = 'kamucurang-fader';
    kamucurang.appendChild(fader);

    const myDiv = env.document.createElement('div');
    myDiv.id = 'myDiv';
    myDiv.setAttribute('data-tsi-adgate-v33', '1');
    const newBtn = env.document.createElement('div');
    newBtn.id = 'newButton';
    newBtn.textContent = 'MATIKAN ADBLOCK UNTUK MELANJUTKAN NONTON';
    myDiv.appendChild(newBtn);
    kamucurang.appendChild(myDiv);

    // 3. Kontena pemain video sah (.player-shell dengan iframe luluvdo)
    const playerShell = env.document.createElement('div');
    playerShell.className = 'player-shell';
    const playerFrame = env.document.createElement('div');
    playerFrame.className = 'player-frame';
    const iframe = env.document.createElement('iframe');
    iframe.setAttribute('src', 'https://luluvdo.com/e/u4d7j04b0gxf');
    playerFrame.appendChild(iframe);
    playerShell.appendChild(playerFrame);
    kamucurang.appendChild(playerShell);

    env.document.body.appendChild(kamucurang);

    // Jalankan pembersihan
    contentModule.scanAndNeutralize();

    // Verifikasi 1: Kelas root ditukar kepada tsi-adblock-off
    assert.ok(env.document.documentElement.classList.contains('tsi-adblock-off'), 'Root mesti mempunyai kelas tsi-adblock-off');
    assert.strictEqual(env.document.documentElement.classList.contains('tsi-adblock-on'), false, 'Root tidak boleh lagi mempunyai tsi-adblock-on');

    // Verifikasi 2: CSS Override aac-tsi-override disuntik
    const injectedStyle = env.document.getElementById('aac-tsi-override');
    assert.ok(injectedStyle, 'Style tag penolak sekatan aac-tsi-override mesti wujud');

    // Verifikasi 3: Notifikasi siapakita dan overlay myDiv disembunyikan
    assert.strictEqual(siapakita.getAttribute('data-aac-managed'), 'true', 'Banner .siapakita mesti ditandakan dan diuruskan');
    assert.strictEqual(siapakita.style.getPropertyValue('display'), 'none', 'Banner .siapakita mesti display none');
    assert.strictEqual(myDiv.getAttribute('data-aac-managed'), 'true', 'Overlay #myDiv mesti ditandakan dan diuruskan');

    // Verifikasi 4: Kontena kamucurang dipulihkan
    assert.strictEqual(kamucurang.style.getPropertyValue('height'), 'auto', 'Tinggi .kamucurang mesti dipulihkan ke auto');
    assert.strictEqual(kamucurang.style.getPropertyValue('overflow'), 'visible', 'Overflow .kamucurang mesti dipulihkan ke visible');

    // Verifikasi 5: Iframe dan player-shell tidak disentuh dan kekal utuh
    assert.strictEqual(iframe.getAttribute('data-aac-managed'), null, 'Iframe pemain TIDAK BOLEH diubah suai');
    assert.strictEqual(playerShell.getAttribute('data-aac-managed'), null, 'Player-shell TIDAK BOLEH diubah suai');
  });

  // ==========================================
  // Ujian 14: Luluvdo/JW Player Protection & Anti-Adblock Bypass
  // ==========================================
  test('Test 14: Perlindungan Pemain Luluvdo/JW Player & Peneutralan Sekatan Dalaman', () => {
    contentModule.updateState({ enabled: true });

    // Sediakan persekitaran luluvdo.com embed
    env.window.location.href = 'https://luluvdo.com/e/u4d7j04b0gxf';
    env.window.location.hostname = 'luluvdo.com';

    // 1. Elemen pemain JW Player sah
    const vplayer = env.document.createElement('div');
    vplayer.id = 'vplayer';
    vplayer.className = 'jwplayer jw-reset jw-skin-jw8-theme';
    const video = env.document.createElement('video');
    vplayer.appendChild(video);
    env.document.body.appendChild(vplayer);

    // 2. Elemen adblock luluvdo (#adbd dan .a469545)
    const adbd = env.document.createElement('div');
    adbd.id = 'adbd';
    adbd.textContent = 'Disable ADBlock plugin to watch video';
    env.document.body.appendChild(adbd);

    const overlay = env.document.createElement('div');
    overlay.className = 'a469545';
    const msg = env.document.createElement('div');
    msg.className = 'b469545';
    msg.textContent = 'Disable Adblock and Click Allow Pop-up Always';
    overlay.appendChild(msg);
    env.document.body.appendChild(overlay);

    // Jalankan pembersihan
    contentModule.scanAndNeutralize();

    // Verifikasi 1: Skrip bypass cRAds disuntik
    const bypassScript = env.document.getElementById('aac-lulu-bypass-script');
    assert.ok(bypassScript, 'Skrip bypass aac-lulu-bypass-script mesti disuntik');

    // Verifikasi 2: Gaya aac-lulu-override disuntik
    const overrideStyle = env.document.getElementById('aac-lulu-override');
    assert.ok(overrideStyle, 'Gaya override aac-lulu-override mesti disuntik');

    // Verifikasi 3: Notifikasi adbd & overlay disembunyikan
    assert.strictEqual(adbd.getAttribute('data-aac-managed'), 'true', 'Banner #adbd mesti diuruskan');
    assert.strictEqual(adbd.style.getPropertyValue('display'), 'none', 'Banner #adbd mesti disembunyikan');
    assert.strictEqual(overlay.getAttribute('data-aac-managed'), 'true', 'Overlay .a469545 mesti diuruskan');

    // Verifikasi 4: Pemain video #vplayer dan elemen video TIDAK disentuh
    assert.strictEqual(vplayer.getAttribute('data-aac-managed'), null, 'Pemain JW Player #vplayer TIDAK BOLEH diusik');
    assert.strictEqual(video.getAttribute('data-aac-managed'), null, 'Elemen video TIDAK BOLEH diusik');
  });

  // ==========================================
  // Ujian 15: Popup & Ad Shield (Brave-Grade Popup & Banner Shield)
  // ==========================================
  test('Test 15: Perisai Iklan & Penyekat Popup Pintar (Suntikan Skrip & Gaya Override)', () => {
    contentModule.updateState({ enabled: true });

    // Jalankan pengaktifan perisai
    const success = contentModule.handlePopupAndAdShield();
    assert.strictEqual(success, true, 'Perisai iklan mesti berjaya diaktifkan');

    // Verifikasi 1: Skrip pemintas popup aac-popup-shield-script disuntik
    const popupScript = env.document.getElementById('aac-popup-shield-script');
    assert.ok(popupScript, 'Skrip pemintas popup mesti disuntik');

    // Verifikasi 2: Gaya perisai aac-adshield-override wujud
    const adStyle = env.document.getElementById('aac-adshield-override');
    assert.ok(adStyle, 'Gaya penolak iklan dan perangkap klik mesti disuntik');

    // Verifikasi 3: Pembersihan semasa OFF
    contentModule.updateState({ enabled: false });
    assert.strictEqual(env.document.getElementById('aac-adshield-override'), null, 'Gaya perisai dipadamkan semasa OFF');
    assert.strictEqual(env.document.getElementById('aac-popup-shield-script'), null, 'Skrip pemintas dipadamkan semasa OFF');
  });
});
