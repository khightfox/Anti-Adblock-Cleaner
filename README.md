# Anti-Adblock Cleaner 2.0 (Edisi Quetta Browser Android)

<p align="center">
  <img src="icons/icon128.png" alt="Anti-Adblock Cleaner Logo" width="96" height="96" />
</p>

<p align="center">
  <strong>Pembersih Notifikasi Anti-Adblock Pembedahan, Perisai Iklan Pintar (Brave-Grade Shield) & Pintasan Ralat 232001 untuk Android Tablet & PC</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-2.4.0-blue.svg?style=flat-square" alt="Version 2.4.0" />
  <img src="https://img.shields.io/badge/Manifest-V3-success.svg?style=flat-square" alt="Manifest V3" />
  <img src="https://img.shields.io/badge/Tests-15%2F15%20Passing-brightgreen.svg?style=flat-square" alt="Tests 15/15 Passing" />
  <img src="https://img.shields.io/badge/Platform-Quetta%20Browser%20%7C%20Brave%20%7C%20Chrome-orange.svg?style=flat-square" alt="Platform" />
  <img src="https://img.shields.io/badge/License-MIT-purple.svg?style=flat-square" alt="License MIT" />
</p>

---

## 📑 Isi Kandungan

- [Pengenalan](#-pengenalan)
- [Ciri-Ciri Utama](#-ciri-ciri-utama)
- [Perbandingan Prestasi](#-perbandingan-prestasi)
- [Laman Web Disokong](#-laman-web-disokong)
- [Struktur Projek](#-struktur-projek)
- [Panduan Pemasangan pada Tablet (Quetta Browser)](#-panduan-pemasangan-pada-tablet-quetta-browser)
- [Panduan Pemasangan pada PC (Brave / Chrome / Edge)](#-panduan-pemasangan-pada-pc-brave--chrome--edge)
- [Suite Ujian Automatik (15 Ujian)](#-suite-ujian-automatik-15-ujian)
- [Penyelesaian Masalah (Troubleshooting Ralat 232001)](#-penyelesaian-masalah-troubleshooting-ralat-232001)
- [Log Perubahan Versi (Changelog)](#-log-perubahan-versi-changelog)
- [Lesen & Hak Cipta](#-lesen--hak-cipta)

---

## 📖 Pengenalan

**Anti-Adblock Cleaner 2.0** ialah pelanjutan pelayar web (*browser extension*) berasaskan **Manifest V3** yang direka khas untuk menghapuskan amaran anti-adblock degil pada laman penstriman video tanpa merosakkan fungsi pemain video (*video player integrity*).

Pada pelayar Android seperti **Quetta Browser** (khususnya dalam mod **Private Space**), penstriman video sering terhalang oleh dua masalah kritikal:
1. **Ralat Pemain `232001` (*This video file cannot be played*):** Berlaku apabila pelayar menyekat sambungan strim HLS pihak ketiga (*cross-origin iframe subresource isolation*).
2. **Banjir Iklan & Popup / Popunder:** Menekan butang *Play* mencetuskan puluhan tab iklan lucah/judi yang agresif serta perangkap klik bertindih (*clickjacking layers*).

Pelanjutan ini menyelesaikan kedua-dua masalah di atas secara automatik — memberikan pengalaman penstriman yang **bersih, lancar, dan bebas iklan setanding pelayar Brave Browser di PC**.

---

## 🌟 Ciri-Ciri Utama

### 🛡️ 1. Perisai Iklan & Popup Pintar (Brave-Grade Shield)
* **Pemintasan `window.open`:** Menyekat cubaan skrip membuka tab iklan atau popunder secara paksa semasa berinteraksi dengan kawasan video.
* **Perlindungan Klik Halimunan (`clickjacking prevention`):** Menapis pautan automatik (`HTMLAnchorElement.prototype.click`) yang cuba membawa pengguna ke laman luar (Shopee, Lazada, kasino, dsb.).
* **Penyembunyian Kosmetik:** Menghilangkan banner iklan bertindih di sekeliling pemain video tanpa mengganggu struktur DOM pemain.

### ⚡ 2. Pintasan Ralat 232001 (Smart Direct Player Toolbar)
* Pada laman rangkaian TSI / Pemersatu (`pemersatufun.com`, `bokeppemersatu.net`), AAC menyuntik bar alat pintar:  
  **`⚡ Mainkan Terus (Bypass 232001)`**
* Membolehkan strim video dimuatkan dalam konteks asal (*First-Party*) sekali gus memintas sekatan sandboxing iframe Quetta Browser secara 100%.

### 🔄 3. Kad Pemulihan Automatik Pemain (In-Player Error Recovery)
* Sekiranya pemain JW Player mengalami ralat sekatan pelayar (Error 232001), kotak hitam ralat akan digantikan serta-merta dengan kad butang interaktif:  
  **`▶️ Mainkan Video di Mod Bersih`**

### ⬅️ 4. Navigasi Kaca Terapung (Glassmorphic Navigation)
* Apabila video dimainkan secara terus di LuluStream / Luluvdo, butang terapung moden `⬅️ Kembali ke Laman Asal` dipaparkan di sudut kiri atas untuk membolehkan pengguna kembali ke galeri video dengan 1 klik.

### 🎯 5. Pengesanan Pembedahan Notifikasi (Surgical Detection)
* Mengesan modal anti-adblock khusus (*CHP Ads Block Detector*, *TSI Adblock Bait v3.3*) melalui gabungan tandatangan teks tajuk, struktur modal bertindih (*fixed overlay*), dan pautan rasmi plugin.
* Tidak menyembunyikan artikel, teks biasa, atau elemen kandungan asal.

### 🔒 6. 100% Privasi Tempatan & Mematuhi CSP
* Tidak menggunakan `unsafe-inline` yang melanggar dasar keselamatan kandungan (*Content Security Policy*).
* Skrip disuntik melalui `web_accessible_resources` (`injected.js`).
* Sifar penjejakan, sifar telemetri luar, dan sifar pelayan proksi pihak ketiga.

---

## 📊 Perbandingan Prestasi

| Ciri / Senario | Pelayar Biasa (Chrome/Edge) | Quetta Browser (Tanpa AAC) | Quetta + AAC 2.0 (v2.4.0) | Brave Browser (PC) |
| :--- | :---: | :---: | :---: | :---: |
| **Peneutralan Notifikasi Anti-Adblock** | ❌ Tersekat | ❌ Tersekat | ✅ **100% Bersih** | ✅ Bersih |
| **Penyekatan Popup Semasa Tekan Play** | ❌ Terbuka Popup | ❌ Terbuka Popup | ✅ **Brave-Grade Shield** | ✅ Disekat |
| **Pemain Video Berfungsi (Tanpa Ralat)** | ⚠️ Kadang Rosak | ❌ Ralat 232001 | ✅ **Lancar & Normal** | ✅ Normal |
| **Bypass Iframe Sandboxing (Private Space)** | ❌ Tiada | ❌ Gagal | ✅ **Bar Pintar 232001** | ✅ Tidak terkesan |
| **Penggunaan Sumber CPU / Bateri** | Tinggi (Banyak Ads) | Tinggi | ⚡ **Sangat Rendah (~5ms)** | Rendah |

---

## 🌐 Laman Web Disokong

| Laman Web / Domain | Sistem Sekatan yang Dikesan | Komponen Pemain yang Dilindungi | Status |
| :--- | :--- | :--- | :---: |
| **`kurakura21.net`** | CHP Ads Block Detector (WordPress) | `#muvipro_player_content_id`, `#timeloading`, `#p1`, `#p2` | ✅ Disokong |
| **`bokeppemersatu.net`** | TSI Adblock Bait v3.3 (`.siapakita`, `.kamucurang`) | `.player-shell`, `.player-box`, `.player-frame` | ✅ Disokong |
| **`pemersatufun.com`** | TSI Gate, Curious Content Gate, Age Gates | `.player-shell`, OOPIF iframe | ✅ Disokong |
| **`pemersatu.store` / `.fun`** | TSI Adblock Bait v3.3 | Kontena pemain & navigasi episod | ✅ Disokong |
| **`luluvdo.com` / `lulustream.com`** | `cRAds`, `xRds`, `#adbd`, `.a469545`, `.video_ad` | `#vplayer`, `.jwplayer`, `.jw-wrapper`, `.jw-media` | ✅ Disokong |

---

## 📁 Struktur Projek

```text
Anti-Adblock-Cleaner/
├── manifest.json              # Konfigurasi Manifest V3 & Web Accessible Resources
├── content.js                 # Skrip pengesanan pembedahan, pelindung pemain & toolbar
├── injected.js                # Skrip konteks tetingkap utama (Brave Shield & bypass CSP)
├── popup.html                 # Antara muka popup mesra skrin sentuh Android
├── popup.css                  # Penggayaan moden dark mode & glassmorphism
├── popup.js                   # Pengawal logik popup & status pelanjutan
├── background.js              # Service worker storan & mesej latar belakang
├── package.json               # Konfigurasi projek & skrip pengujian npm
├── anti-adblock-cleaner-2.0.zip# Pakej arkib sedia pasang untuk pelayar Android
├── icons/                     # Ikon pelanjutan pelbagai resolusi
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── tests/                     # Suite ujian automatik (Node.js Test Runner)
│   ├── synthetic_dom.js       # Simulator DOM bebas kebergantungan luar
│   ├── test_cases.test.js     # 15 senario ujian mandatori komprehensif
│   └── run_all_tests.js       # Skrip pelaksana ujian pantas CLI
├── README.md                  # Dokumentasi rasmi projek (Bahasa Melayu)
├── TEST_PLAN.md               # Pelan ujian fizikal pada peranti tablet Android
├── BUG_REPORT.md              # Laporan analisis punca pepijat & penyelesaian
└── CHANGELOG.md               # Rekod sejarah kemas kini setiap versi
```

---

## 📲 Panduan Pemasangan pada Tablet (Quetta Browser)

Quetta Browser pada Android membolehkan pemasangan pelanjutan Chrome terus melalui fail ZIP atau folder *unpacked*.

### Kaedah 1: Menggunakan Fail ZIP (Paling Mudah)
1. Muat turun fail **`anti-adblock-cleaner-2.0.zip`** ke tablet anda (biasanya berada di folder `Download`).
2. Buka **Quetta Browser** pada tablet anda.
3. Buka Menu Pelayar (ikon tiga titik/garis) ➔ pilih **Extensions** (Pelanjutan).
4. Jika terdapat versi lama, tekan **Remove Extension** (ikon tong sampah merah).
5. Tekan butang **`+`** (Pasang / Add Extension) dan pilih fail **`anti-adblock-cleaner-2.0.zip`**.
6. Pastikan suis **`On`** dan suis **`Run In Private Space`** diaktifkan.

### Kaedah 2: Menggunakan Folder Ekstensi (Developer Mode)
1. Salin folder projek ke tablet anda (cth: `/sdcard/Download/AdsBlockCleaner/`).
2. Di Quetta Browser, buka alamat: `chrome://extensions`.
3. Hidupkan suis **Developer mode** di bahagian atas.
4. Tekan butang **Load unpacked** dan pilih folder yang mengandungi `manifest.json`.

---

## 💻 Panduan Pemasangan pada PC (Brave / Chrome / Edge)

1. Muat turun atau klon repositori ini:
   ```bash
   git clone https://github.com/khightfox/Anti-Adblock-Cleaner.git
   ```
2. Buka pelayar web anda dan pergi ke halaman pelanjutan:
   * **Brave:** `brave://extensions`
   * **Chrome:** `chrome://extensions`
   * **Edge:** `edge://extensions`
3. Aktifkan **Developer mode** (Mod Pembangun) di penjuru kanan atas.
4. Klik butang **Load unpacked** (Muat yang tidak dipakej).
5. Pilih folder projek `Anti-Adblock-Cleaner`.
6. Pelanjutan kini aktif secara automatik pada semua laman penstriman yang disokong.

---

## 🧪 Suite Ujian Automatik (15 Ujian)

Projek ini dilengkapi suite pengesahan terbina-dalam menggunakan pelari ujian asli Node.js (`Node.js Native Test Runner`) tanpa memerlukan pemasangan `jest` atau perpustakaan luar:

```bash
# Jalankan suite ujian penuh melalui npm:
npm test

# Atau jalankan pelaksana ujian secara langsung:
node tests/run_all_tests.js
```

### Senarai 15 Ujian Mandatori:
* ✅ **Ujian 1:** Kesahan `manifest.json` (Struktur, Medan Wajib & Fail Rujukan).
* ✅ **Ujian 2:** Elemen artikel & teks biasa tidak disembunyikan secara silap.
* ✅ **Ujian 3:** Notifikasi anti-adblock sebenar (*CHP Plugin*) dikesan dengan tepat.
* ✅ **Ujian 4:** Perlindungan mutlak integriti pemain video & kontena perkongsian.
* ✅ **Ujian 5:** Pengesanan notifikasi modal yang disuntik secara dinamik.
* ✅ **Ujian 6:** Kawalan mutasi DOM berulang (*Infinite Loop Guard*).
* ✅ **Ujian 7:** Kawalan Suis Utama ON/OFF & pemulihan gaya asal serta-merta.
* ✅ **Ujian 8:** Sifar ralat / sifar modifikasi pada halaman tanpa notifikasi.
* ✅ **Ujian 9:** Sifar ralat pada halaman tanpa komponen pemain video.
* ✅ **Ujian 10:** Ketahanan ralat terhadap nod DOM rosak / struktur tidak standard.
* ✅ **Ujian 11:** Pembersihan menyeluruh (*cleanup unmounting*) apabila pelanjutan dimatikan.
* ✅ **Ujian 12:** Penanda aras kelajuan & prestasi pemprosesan (< 50ms, catatan rekod: ~5ms).
* ✅ **Ujian 13:** Peneutralan TSI Adblock v3.3 (`bokeppemersatu.net`) & perlindungan iframe.
* ✅ **Ujian 14:** Perlindungan pemain Luluvdo/JW Player & pintasan adblock dalaman.
* ✅ **Ujian 15:** Pengaktifan perisai iklan pintar & pemintasan popup (Brave Shield).

---

## 🛠️ Penyelesaian Masalah (Troubleshooting Ralat 232001)

### ❓ Mengapa Pemain JW Player Menunjukkan "Error Code: 232001"?

```text
This video file cannot be played.
(Error Code: 232001)
```

1. **Punca 1 — Sekatan Rentas-Iframe dalam Mod Private Space Quetta Browser:**
   * Di dalam Quetta Browser, iframe yang memuatkan video (`luluvdo.com`) disandbox secara ketat. Apabila pemain JW Player meminta fail media `.m3u8` daripada pelayan CDN (`*.tnmr.org`), Quetta menyekat sambungan tersebut sehingga tamat masa (*timeout 10 saat*).
   * **Penyelesaian AAC 2.0:**  
     Tekan butang **`⚡ Mainkan Terus (Bypass 232001)`** pada bar alat di atas video, atau tekan butang **`▶️ Mainkan Video di Mod Bersih`** pada kad pemulihan pemain. Video akan dimuatkan dalam mod bebas sekatan dengan sokongan perisai iklan penuh!

2. **Punca 2 — Sekatan AdGuard DNS (`dns.adguard.com`):**
   * Pelayan DNS AdGuard menyekat domain `tnmr.org` secara automatik (`0.0.0.0`), menyebabkan video gagal dimuatkan sama sekali.
   * **Penyelesaian:**  
     Tukar tetapan Private DNS pada Android tablet anda kepada Cloudflare:  
     `1dot1dot1dot1.cloudflare-dns.com`  
     *(Tetapan Android ➔ Network & Internet ➔ Private DNS ➔ Masukkan alamat Cloudflare di atas)*.

3. **Punca 3 — Butang "Click To Play" pada Tema Muvipro:**
   * Pada laman seperti `kurakura21.net`, pemain video memerlukan klik pertama pengguna untuk memilih pelayan (*Server 1 / Server 2*). Tekan butang **"Click To Play"** untuk memulakan penstriman.

---

## 📜 Log Perubahan Versi (Changelog)

### [2.4.0] — 25 Oktober 2026
* **Bar Pintasan Ralat 232001:** Menambah bar alat *Perisai Pemain AAC* di atas kawasan video untuk memainkan strim secara terus tanpa sekatan iframe.
* **Kad Pemulihan Pemain Automatik:** Kotak hitam ralat 232001 digantikan secara automatik dengan butang *Mainkan Video di Mod Bersih*.
* **Navigasi Kaca Terapung:** Butang `⬅️ Kembali ke Laman Asal` disediakan semasa memainkan video terus di LuluStream.
* **Kepatuhan CSP Penuh:** Menghapuskan ralat sekatan skrip sebaris melalui fail `injected.js` dalam `web_accessible_resources`.

### [2.3.0] — 25 Oktober 2026
* **Perisai Iklan Brave-Grade:** Memintas cubaan `window.open` dan menapis klik automatik pada pautan iklan luaran.
* **Sokongan Tab Rahsia:** Menambah konfigurasi `"incognito": "spanning"` dalam manifest.

### [2.2.0] — 24 Oktober 2026
* **Sokongan Rentas Iframe:** Konfigurasi `"all_frames": true` untuk melindungi pemain Luluvdo dan JW Player.

---

## 📄 Lesen & Hak Cipta

Dilesenkan di bawah terma [Lesen MIT](LICENSE).

Hak Cipta (c) 2026 **Knight Fox**. Bebas digunakan, diubah suai, dan diedarkan.
