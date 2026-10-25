# Anti-Adblock Cleaner 2.0 (Edisi Quetta Browser Android) - v2.4.0

Pelanjutan pelayar web (*browser extension*) khusus untuk meneutralkan notifikasi anti-adblock pada laman penstriman video (menyokong `kurakura21.net`, `bokeppemersatu.net`, `pemersatu.fun`, `pemersatu.store`, `luluvdo.com`, `lulustream.com`, dsb.) sambil **menjamin integriti dan kefungsian penuh pemain video (video player)** serta menyekat cubaan popup dan iklan seperti pelayar Brave PC.

Dibangunkan berasaskan spesifikasi ketat **Manifest V3** untuk pelayar berasaskan Chromium pada tablet Android, terutamanya **Quetta Browser**.

---

## 🌟 Ciri-Ciri Utama

1. **Perisai Iklan & Penyekat Popup Pintar (Brave-Grade Shield):**
   * Memintas panggilan `window.open` kosong atau luaran secara automatik untuk menghalang popup/popunder semasa berinteraksi dengan kawasan video.
   * Melindungi pautan klik automatik (`HTMLAnchorElement.prototype.click`) yang cuba membuka tab pengiklan.
   * Menyembunyikan banner iklan pengganggu di sekeliling pemain secara kosmetik tanpa mengubah struktur halaman.

2. **Pintasan Ralat 232001 (Smart Direct Player Toolbar):**
   * Menyuntik bar alat *Perisai Pemain AAC* di atas kontena pemain video pada laman rangkaian TSI/Pemersatu dengan butang pantas `⚡ Mainkan Terus (Bypass 232001)`.
   * Memintas sekatan subresource rentas-asal (*cross-origin iframe isolation*) yang wujud dalam mod Private Space Quetta Browser.

3. **Kad Pemulihan Automatik Pemain (In-Player Error Recovery):**
   * Mengesan ralat sekatan pelayar 232001 secara automatik dan menggantikan kotak ralat hitam dengan kad pemulihan mesra pengguna: `▶️ Mainkan Video di Mod Bersih`.

4. **Navigasi Kaca 'Kembali' (Top-Level Glassmorphic Navigation):**
   * Menyediakan butang navigasi terapung `⬅️ Kembali ke Laman Asal` dengan reka bentuk kaca moden apabila memainkan strim secara terus di LuluStream.

5. **Pengesanan Pembedahan (Surgical Detection):**
   * Mengesan modal anti-adblock khusus (*CHP Ads Block Detector*, *TSI Adblock Bait v3.3*) melalui gabungan tandatangan teks tajuk, struktur modal bertindih (*fixed overlay*), dan pautan rasmi plugin.
   * Tidak menyembunyikan artikel, teks biasa, atau elemen bukan sekatan.

6. **Perlindungan Pemain Video (Player Protection Matrix):**
   * Melindungi komponen pemain video (`#muvipro_player_content_id`, `.player-wrap`, `#vplayer`, `.jwplayer`, `#timeloading`, dsb.).
   * Tidak memadam skrip `ajax-player.js`, iframe, atau elemen media.

7. **Pengesanan Dinamik Cekap (MutationObserver):**
   * Memantau elemen yang disuntik secara dinamik tanpa membebankan CPU atau bateri peranti.

8. **Suis Utama (Master ON/OFF) & Mod Diagnostik Tempatan:**
   * Suis pantas pada popup dengan pemulihan gaya asal serta-merta apabila dimatikan.
   * 100% privasi tempatan (tiada data dihantar ke mana-mana pelayan luar).

---

## 📁 Struktur Fail Projek

```text
Ads Block Cleaner/
├── manifest.json              # Konfigurasi Manifest V3 & Web Accessible Resources
├── content.js                 # Skrip pengesanan pembedahan, pelindung pemain & toolbar
├── injected.js                # Skrip konteks halaman (Brave Shield & bebas CSP)
├── popup.html                 # Antara muka popup mesra skrin sentuh Android
├── popup.css                  # Penggayaan moden dark mode & glassmorphism
├── popup.js                   # Pengawal logik popup & status pelanjutan
├── background.js              # Service worker storan & mesej
├── package.json               # Konfigurasi projek & skrip pengujian
├── icons/                     # Ikon pelanjutan pelbagai resolusi
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── tests/                     # Suite ujian automatik (Node.js Test Runner)
│   ├── synthetic_dom.js       # Simulator DOM bebas kebergantungan luar
│   ├── test_cases.test.js     # 15 senario ujian mandatori
│   └── run_all_tests.js       # Skrip pelaksana ujian CLI
├── README.md                  # Panduan dokumentasi ini (Bahasa Melayu)
├── TEST_PLAN.md               # Panduan ujian manual pada tablet Quetta (Bahasa Melayu)
├── BUG_REPORT.md              # Laporan bedah siasat pepijat & pembetulan
└── CHANGELOG.md               # Rekod perubahan versi
```

---

## 📲 Panduan Pemasangan pada Quetta Browser (Android Tablet)

Quetta Browser pada Android menyokong pemasangan pelanjutan Chrome melalui fail ZIP atau folder *unpacked*.

### Kaedah 1: Menggunakan Fail ZIP
1. Buka **Quetta Browser** pada tablet anda.
2. Buka Menu Pelayar ➔ **Extensions** (Pelanjutan).
3. Jika terdapat versi lama, tekan **Remove Extension** (ikon tong sampah merah).
4. Tekan butang **+** (Pasang / Add Extension) dan pilih fail **`anti-adblock-cleaner-2.0.zip`** di folder `Download`.
5. Pastikan suis **On** dan **Run In Private Space** diaktifkan.

### Kaedah 2: Menggunakan Folder Ekstensi (Developer Mode)
1. Salin keseluruhan folder projek `Ads Block Cleaner` ke storan peranti tablet.
2. Buka `chrome://extensions` di Quetta Browser.
3. Aktifkan **Developer mode** di penjuru atas.
4. Tekan butang **Load unpacked** dan pilih folder projek yang mengandungi `manifest.json`.

---

## 🧪 Pelaksanaan Ujian Automatik

Projek ini dilengkapi 15 ujian automatik tanpa sebarang kebergantungan luar (`zero external dependencies`):

```bash
# Jalankan suite ujian penuh melalui npm:
npm test

# Atau jalankan pelaksana ujian langsung:
node tests/run_all_tests.js
```

### Keputusan Ujian:
* **Ujian 1: Kesahan manifest.json** — LULUS (PASS)
* **Ujian 2: Elemen teks biasa tidak disembunyikan** — LULUS (PASS)
* **Ujian 3: Notifikasi anti-adblock dikesan tepat** — LULUS (PASS)
* **Ujian 4: Perlindungan pemain video & kontena perkongsian** — LULUS (PASS)
* **Ujian 5: Pengesanan notifikasi dinamik** — LULUS (PASS)
* **Ujian 6: Mutasi DOM berulang tanpa gelung infiniti** — LULUS (PASS)
* **Ujian 7: Kawalan ON/OFF & pemulihan gaya asal** — LULUS (PASS)
* **Ujian 8: Tiada ralat pada halaman tanpa notifikasi** — LULUS (PASS)
* **Ujian 9: Tiada ralat pada halaman tanpa pemain** — LULUS (PASS)
* **Ujian 10: Ketahanan ralat terhadap DOM tidak sah** — LULUS (PASS)
* **Ujian 11: Pembersihan menyeluruh (cleanup)** — LULUS (PASS)
* **Ujian 12: Penanda aras prestasi pantas (< 50ms)** — LULUS (PASS, ~5ms)
* **Ujian 13: Peneutralan TSI Adblock v3.3 (bokeppemersatu.net) & Perlindungan Iframe Pemain** — LULUS (PASS)
* **Ujian 14: Perlindungan Pemain Luluvdo/JW Player & Peneutralan Sekatan Dalaman** — LULUS (PASS)
* **Ujian 15: Perisai Iklan & Penyekat Popup Pintar (Suntikan Skrip & Gaya Override)** — LULUS (PASS)

---

## 🛠️ Panduan Penyelesaian Masalah (Troubleshooting)

1. **Pemain Video Menunjukkan "This video file cannot be played. (Error Code: 232001)":**
   * **Punca:** Sekatan *cross-origin iframe subresource* di dalam mod Private Space Quetta Browser menghalang pemain JW Player memuatkan strim HLS daripada domain CDN (`*.tnmr.org`).
   * **Penyelesaian:**
     * Tekan butang **`⚡ Mainkan Terus (Bypass 232001)`** di atas pemain video atau tekan butang **`▶️ Mainkan Video di Mod Bersih`** pada pemain.
     * Pastikan Private DNS tablet anda menggunakan Cloudflare (`1dot1dot1dot1.cloudflare-dns.com`) dan bukan `dns.adguard.com` (yang menyekat hos strim tnmr).

2. **Video tidak bermula secara automatik:**
   * Di sesetengah tapak penstriman (seperti `kurakura21.net`), pemain video tema *Muvipro* memerlukan interaksi pengguna. Tekan butang **"Click To Play"** atau pilih tab **SERVER 1** / **SERVER 2** pada panel pemain video untuk memuatkan strim.

---

## 📄 Lesen

Hak Cipta (c) 2026 Knight Fox. Diedarkan di bawah Terma Lesen MIT.
