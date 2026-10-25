# PELAN UJIAN MANUAL PADA TABLET ANDROID
## Anti-Adblock Cleaner 2.0 (Quetta Browser)

Dokumen ini mengandungi panduan langkah-demi-langkah bagi pengujian manual pada tablet Android sebenar menggunakan **Quetta Browser** tanpa memerlukan komputer desktop.

---

## 🎯 Objektif Ujian
Memastikan bahawa:
1. Notifikasi **“Ads Blocker Detected!!!”** disembunyikan sepenuhnya.
2. Pemain video kekal berfungsi dan video dapat dimainkan dengan lancar.
3. Halaman boleh diskrol dengan normal tanpa tersekat.
4. Suis ON/OFF dan Mod Diagnostik berfungsi dengan betul.

---

## 📋 Senarai Semak Ujian Manual (Manual Testing Checklist)

### Fasa 1: Pemasangan & Persediaan Pelanjutan
- [ ] **Langkah 1:** Muat turun atau salin folder `Ads Block Cleaner` ke storan dalaman tablet anda (contoh: folder `Downloads`).
- [ ] **Langkah 2:** Buka aplikasi **Quetta Browser** pada tablet.
- [ ] **Langkah 3:** Masuk ke menu pelanjutan:
  * Tekan menu (tiga titik / garis) ➔ pilih **Extensions**, ATAU
  * Taip `chrome://extensions` pada palang alamat.
- [ ] **Langkah 4:** Hidupkan **Developer Mode** (Mod Pembangun) di penjuru atas skrin.
- [ ] **Langkah 5:** Tekan **Load unpacked** dan pilih folder `Ads Block Cleaner`.
- [ ] **Langkah 6:** Sahkan pelanjutan **Anti-Adblock Cleaner 2.0** muncul dengan lencana aktif.

---

### Fasa 2: Pengesahan Keadaan Asal (Tanpa Pelanjutan)
- [ ] **Langkah 7:** Buka tab baharu dan layari laman sasaran:
  `https://kurakura21.net/digoyang-jilbab-langsing-kacamata/` (atau mana-mana video pilihan).
- [ ] **Langkah 8:** Perhatikan sama ada modal amaran **“Ads Blocker Detected!!!”** muncul di skrin tablet anda.
- [ ] **Langkah 9:** Ambil tangkapan skrin (*screenshot*) keadaan ini sebagai rujukan keadaan asal.

---

### Fasa 3: Pengujian Dengan Pelanjutan Aktif (Normal Mode)
- [ ] **Langkah 10:** Buka popup pelanjutan dengan menekan ikon perisai hijau **Anti-Adblock Cleaner** di bar alat pelayar.
- [ ] **Langkah 11:** Pastikan suis **Perlindungan Pintar** berada dalam kedudukan **AKTIF (Hijau)**.
- [ ] **Langkah 12:** Muat semula (*Refresh*) halaman video `kurakura21.net`.
- [ ] **Langkah 13:** **Pemeriksaan Visual Notifikasi:**
  * Sahkan bahawa modal amaran **“Ads Blocker Detected!!!”** HILANG serta-merta.
  * Sahkan bahawa latar belakang kelabu gelap (*backdrop overlay*) tidak menghalang skrin.
- [ ] **Langkah 14:** **Pemeriksaan Skrol:**
  * Gerakkan jari anda ke atas dan ke bawah pada skrin tablet.
  * Sahkan halaman boleh diskrol secara lancar tanpa tersekat.

---

### Fasa 4: Pengujian Pemain Video (Playback Test Matrix)
- [ ] **Langkah 15:** Cari kawasan pemain video bertajuk tema *Muvipro*:
  * Jika terdapat butang **"Click To Play"**, tekan butang tersebut.
- [ ] **Langkah 16:** Jika video belum bermula secara automatik:
  * Tekan butang tab **SERVER 1** atau **SERVER 2** pada senarai pelayan di bawah video.
- [ ] **Langkah 17:** **Pemeriksaan Main Semula (Playback Check):**
  * Adakah butang *Play* bertindak balas? (Ya / Tidak)
  * Adakah video mula berputar dan memaparkan gambar? (Ya / Tidak)
  * Adakah audio kedengaran jelas? (Ya / Tidak)
  * Adakah kawalan skrin penuh (*Full Screen*) berfungsi? (Ya / Tidak)

---

### Fasa 5: Pengujian Mod Diagnostik
- [ ] **Langkah 18:** Buka semula popup pelanjutan.
- [ ] **Langkah 19:** Hidupkan suis **Mod Diagnostik (Biru)**.
- [ ] **Langkah 20:** Tekan butang **"Imbas & Bersihkan Sekarang"**.
- [ ] **Langkah 21:** Tekan butang **"Papar Log Diagnostik"**.
- [ ] **Langkah 22:** Sahkan bahawa log memaparkan:
  * `playerFound: true`
  * Elemen notifikasi yang berjaya dineutralkan.

---

### Fasa 6: Pengujian Suis Dimatikan (OFF Toggle)
- [ ] **Langkah 23:** Matikan suis **Perlindungan Pintar (Merah/Mati)** pada popup.
- [ ] **Langkah 24:** Muat semula halaman laman web.
- [ ] **Langkah 25:** Sahkan bahawa notifikasi anti-adblock kembali seperti asal (membuktikan tiada perubahan kekal atau merosakkan struktur laman).
- [ ] **Langkah 26:** Hidupkan semula pelanjutan untuk menikmati tontonan bersih.

---

## 📸 Panduan Mengumpul Bukti & Ralat (Jika Berlaku Masalah)

Sekiranya video masih tidak dapat dimainkan selepas notifikasi hilang:
1. **Ambil Tangkapan Skrin (Screenshot):**
   * Tangkapan skrin kawasan pemain video (menunjukkan butang Server atau sebarang mesej ralat).
   * Tangkapan skrin popup pelanjutan dengan bahagian "Log Diagnostik" terbuka.
2. **Semak Sambungan Internet & Sekatan DNS:**
   * Sesetengah pelayan penstriman pihak ketiga disekat oleh DNS ISP. Pastikan sambungan stabil atau cuba tukar antara **SERVER 1** dan **SERVER 2**.
3. **Salin Log Diagnostik:**
   * Tekan butang "Papar Log Diagnostik", salin teks tersebut dan simpan untuk disemak.

---

## 📊 Status Pengesahan Semasa
| Tahap Pengesahan | Status | Nota |
|---|---|---|
| **Ujian Unit & Integrasi Automatik (12 Ujian)** | **LULUS (12/12)** | Disahkan pada enjin Node.js |
| **Pengesahan Peranti Fizikal (Quetta Tablet)** | **MENUNGGU UJIAN PENGGUNA** | Ikuti senarai semak di atas |
| **Pengesahan Main Semula Video (Playback-Verified)** | **MENUNGGU UJIAN PENGGUNA** | Sahkan melalui Fasa 4 senarai semak |
