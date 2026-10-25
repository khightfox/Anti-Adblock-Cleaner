# LOG PERUBAHAN (CHANGELOG)
## Anti-Adblock Cleaner

Semua perubahan penting bagi setiap versi didokumentasikan di sini.

### [2.4.0] — 25 Oktober 2026

#### 🚀 Pintasan Ralat 232001 & Pemain Langsung Bersih (Smart Direct Player & Error Recovery)
* **Pintasan Ralat 232001 Quetta Browser (Direct Stream Toolbar):**
  * Menyuntik bar alat *Perisai Pemain AAC* di atas kawasan pemain video pada laman rangkaian TSI/Pemersatu dengan butang pintar `⚡ Mainkan Terus (Bypass 232001)`.
  * Memintas sekatan subresource rentas-asal (cross-origin iframe restriction) dalam mod Private Space Quetta Browser.
* **Kad Pemulihan Automatik Pemain (In-Player Error Recovery):**
  * Mengesan secara automatik jika ralat 232001 berlaku pada pemain JW Player dan memaparkan kad pemulihan mesra pengguna `▶️ Mainkan Video di Mod Bersih`.
* **Navigasi Kaca 'Kembali' (Top-Level Glassmorphic Navigation):**
  * Menyediakan butang navigasi terapung `⬅️ Kembali ke Laman Asal` dengan reka bentuk kaca moden semasa memainkan video secara terus di LuluStream.
* **Pengukuhan Perisai Iklan & Popup (Brave-Grade Shield):**
  * Memintas panggilan `window.open` kosong/blank dan menapis cubaan klik automatik `HTMLAnchorElement.prototype.click` pada pautan iklan luaran.

---

### [2.3.0] — 25 Oktober 2026

#### 🚀 Perisai Iklan & Penyekat Popup Pintar (Brave-Grade Popup & Ad Shield)
* **Penyekat Popup & Popunder Automatik (`window.open` Interception):**
  * Memintas dan menyekat cubaan skrip membuka tab baru/iklan luaran secara automatik semasa menekan butang *Play* atau berinteraksi dengan kawasan pemain video.
* **Pembersihan Perangkap Klik & Lapisan Halimunan (Clickjacking Prevention):**
  * Menyembunyikan dan melumpuhkan pautan bertindih di atas pemain tema Muvipro, TSI, dan JW Player.
  * Menyembunyikan banner iklan pengganggu di sekeliling pemain video secara kosmetik tanpa menyentuh struktur pemain.
* **Pengoptimuman Masa Nyata & Peningkatan Ujian:**
  * Penambahbaikan semakan laluan pantas (*fast-path check*), mengurangkan penanda aras ke ~4.9ms.
  * Menambah Ujian 15 (*Test 15: Popup & Ad Shield*).
  * 15 daripada 15 ujian lulus sepenuhnya (100% Pass).

---

### [2.2.0] — 24 Oktober 2026

#### 🚀 Perlindungan Pemain Video Iframe (luluvdo.com & JW Player)
* **Sokongan Rentas Iframe (`all_frames: true`):**
  * Memperluaskan pelanjutan untuk beroperasi di dalam iframe pemain video (`luluvdo.com`, `lulustream.com`).
* **Pintasan Anti-Adblock Dalaman Pemain Video:**
  * Menyuntik pemboleh ubah `cRAds = true` dan `justDetectAdblock` terus ke dalam konteks pemain bagi menghalang pelayan video daripada mengunci strim.
  * Membatalkan rutin penutup `showADBOverlay` dan `showGuardOverlay`.
  * Menyembunyikan amaran `#adbd` dan overlay `.a469545`.
* **Perlindungan Pemain JW Player:**
  * Menambah `#vplayer`, `.jwplayer`, `.jw-wrapper`, dan `.jw-media` ke dalam matriks komponen terlindung mutlak.
* **Peningkatan Suite Ujian Automatik:**
  * Menambah Ujian 14 (*Test 14: Luluvdo/JW Player Protection & Anti-Adblock Bypass*).
  * 14 daripada 14 ujian lulus sepenuhnya (100% Pass).

---

### [2.1.0] — 24 Oktober 2026

#### 🚀 Penambahan Sokongan Baharu (bokeppemersatu.net & Rangkaian TSI)
* **Sokongan Rangkaian TSI Adblock Bait & Ad-Gate v3.3:**
  * Menambah padanan domain pada `manifest.json`: `bokeppemersatu.net`, `pemersatu.store`, `pemersatu.fun`, `pemersatufun.com`.
  * **Peneutralan Pembedahan TSI Adblock:**
    * Menyembunyikan banner amaran `.siapakita` (*"KAMU MELIHAT PESAN INI KARENA ADBLOCKING MENYALA..."*).
    * Memulihkan kontena pemain `.kamucurang` daripada sekatan ketinggian `110px` dan `overflow: hidden` kembali kepada `auto` & `overflow: visible`.
    * Menyembunyikan fader gelap `.kamucurang-fader` dan overlay sekatan `#myDiv[data-tsi-adgate-v33="1"]` (*"MATIKAN ADBLOCK UNTUK MELANJUTKAN NONTON"*).
    * Membuang kelas `tsi-adblock-on` dan menggantikannya dengan `tsi-adblock-off` pada elemen `<html>`.
    * Menyuntik gaya penolak sekatan `<style id="aac-tsi-override">` secara dinamik.
* **Perlindungan Mutlak Pemain Video Luaran:**
  * Melindungi pemain video berasaskan `iframe` (seperti pelayan `luluvdo.com`), `.player-shell`, `.player-box`, dan komponen video induk daripada sebarang pengubahsuaian atau penyembunyian.
* **Peningkatan Suite Ujian Automatik:**
  * Menambah Ujian 13 (*Test 13: TSI Adblock Neutralization & Player Iframe Protection*).
  * 13 daripada 13 ujian lulus sepenuhnya (100% Pass).

---

### [2.0.0] — 24 Oktober 2026

#### 🚀 Penambahbaikan Utama & Seni Bina Baharu
* **Peralihan Penuh ke Manifest V3:** Menggunakan standard moden Chrome Extension Manifest V3 dengan *Service Worker* latar belakang dan kebenaran minimum yang ketat.
* **Pengesanan Pembedahan Anti-Adblock (Surgical Detection):**
  * Menggantikan kaedah penyembunyian generik berasaskan perkataan "ad" dengan sistem penilaian berbilang kriteria khusus untuk mengesan plugin *CHP Ads Block Detector*.
* **Matriks Perlindungan Pemain Video (Player Protection Matrix):**
  * Memperkenalkan perlindungan mutlak bagi komponen pemain tema *Muvipro* (`#muvipro_player_content_id`, `.player-wrap`, `#bannerplayer-wrap`, `#timeloading`, tab `#p1`/`#p2`, butang pelayan).
  * Memastikan tiada skrip pemuat video (`ajax-player.js`) dipadam atau disekat.
* **Pemulihan Skrol Automatik:**
  * Menambah pemulihan automatik untuk `overflow: auto` pada `body` dan `html` sekiranya disekat oleh modal anti-adblock.
* **Pengesanan Dinamik Cekap (MutationObserver):**
  * Pemantau mutasi DOM pintar dengan teknik *debouncing* untuk menghapuskan notifikasi yang disuntik kemudian tanpa gelung infiniti.
* **Antara Muka Popup Moden (Glassmorphism & Touch-Friendly):**
  * Reka bentuk baharu gelap (Dark Mode) khusus untuk skrin sentuh tablet Android.
  * Suis kawalan utama (Master ON/OFF).
  * Suis Mod Diagnostik.
  * Butang manual "Imbas & Bersihkan Sekarang".
  * Pemapar log diagnostik setempat.
* **Suite Ujian Automatik Komprehensif:**
  * 12 ujian unit dan integrasi mandatori tanpa sebarang kebergantungan luar (`zero external dependencies`).
  * 100% kelulusan ujian (12/12 LULUS).

#### 🐛 Pembetulan Pepijat (Bug Fixes)
* Menyelesaikan masalah pemain video tidak dapat berputar selepas notifikasi dihilangkan pada versi 1.0.
* Membetulkan ralat gaya pemulihan `undefined` kepada nilai rentetan kosong yang sah.
* Menambah pengoptimuman *fast-path* pada semakan elemen terlindung, mengurangkan masa pemprosesan DOM daripada 310ms kepada 17.7ms (penjimatan masa 94.3%).
* Menyelaras pelaksanaan skrip pengujian pada sistem operasi Windows yang mempunyai ruang kosong pada nama direktori.

---

### [1.0.0] — Versi Awal
* Pelaksanaan asas penyembunyian notifikasi anti-adblock.
* Isu yang dikenal pasti: Pemain video gagal memainkan video selepas notifikasi disembunyikan.
