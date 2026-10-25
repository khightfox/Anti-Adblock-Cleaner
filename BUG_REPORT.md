# LAPORAN ANALISIS PEPIJAT & PEMBAIKAN (BUG REPORT)
## Anti-Adblock Cleaner 2.0

Dokumen ini merekodkan kecacatan (*defects*), analisis punca sebenar (*root cause analysis*), pembaikan yang dilaksanakan, dan pengesahan ujian.

---

### BUG-001: Video Player Gagal Berfungsi Selepas Notifikasi Dihilangkan (Masalah Asal v1.0)
* **Keterangan Masalah:** Pada versi terdahulu, notifikasi "Ads Blocker Detected!!!" berjaya disembunyikan, tetapi pemain video pada `kurakura21.net` tidak dapat memainkan video.
* **Analisis Punca Sebenar (Root Cause Analysis):**
  1. *Penyingkiran Kontena Berlebihan:* Versi lama menggunakan selektor generik seperti `[class*="ad"]` atau `[id*="banner"]` yang secara tidak sengaja menyembunyikan kontena pemain tema Muvipro seperti `#bannerplayer-wrap`, `.bannerplayer`, atau butang interaksi `Click To Play` (`#timeloading`).
  2. *Kekunci Skrol & Pointer-Events:* Skrip `chp-ads-block-detector` mengunci interaktiviti halaman melalui `overflow: hidden` pada `body`/`html` dan lapisan latar belakang telus. Apabila modal disembunyikan secara visual sahaja tanpa melepaskan kunci skrol dan acara klik, pengguna tidak dapat menekan butang SERVER 1 / SERVER 2 untuk memuatkan strim AJAX.
* **Penyelesaian v2.0:**
  * Mewujudkan **Matriks Perlindungan Pemain Video** (`PROTECTED_PLAYER_SELECTORS`): sebarang elemen pemain video atau leluhurnya dilarang sama sekali daripada disentuh atau disembunyikan.
  * Menggunakan **Pengesanan Pembedahan Berbilang Kriteria**: hanya menyembunyikan elemen jika memenuhi gabungan tajuk *Ads Blocker Detected*, teks amaran, dan tandatangan plugin CHP.
  * Menambah fungsi pemulihan automatik `restorePageScrollAndInteractivity()` yang membetulkan `overflow: auto` dan memulihkan acara klik pada halaman.
* **Pengesahan Ujian:** Ujian Automatik 4 (Player Protection Matrix) & Ujian Automatik 2 (Unrelated Elements) LULUS 100%.

---

### BUG-002: Pemulihan Nilai Gaya `display` Menghasilkan `undefined` Semasa Suis OFF
* **Keterangan Masalah:** Semasa menjalankan suite ujian Ujian 7 (ON/OFF State), elemen yang dipulihkan menghasilkan `display: undefined` dan bukannya rentetan kosong `''`.
* **Punca Sebenar:** Memanggil `element.style.removeProperty('display')` pada persekitaran sintetik memadam kunci objek dan mengembalikan `undefined` dan bukannya mematuhi tingkah laku standard pelayar (`CSSStyleDeclaration` mengembalikan `''` apabila sifat tidak ditetapkan).
* **Penyelesaian:**
  * Mengemas kini `restoreAllModifications()` dalam `content.js` untuk menetapkan `element.style.display = originalDisplay || ''`.
  * Menambah lapisan `Proxy` pada objek gaya `MockElement` dalam `tests/synthetic_dom.js` supaya sentiasa mengembalikan `''` untuk sifat CSS yang tidak ditetapkan.
* **Pengesahan Ujian:** Ujian 7 LULUS 100%.

---

### BUG-003: Pengumpulan Observer Berganda dalam Persekitaran Ujian
* **Keterangan Masalah:** Ujian 11 gagal kerana `MockMutationObserver.instances` mengandungi 9 contoh observer terdahulu dari ujian sebelumnya.
* **Punca Sebenar:** Array pemantauan global tidak dikosongkan sebelum setiap ujian dimulakan.
* **Penyelesaian:** Menambah `env.MockMutationObserver.instances.length = 0;` dalam fungsi `beforeEach()` di `tests/test_cases.test.js`.
* **Pengesahan Ujian:** Ujian 11 LULUS 100%.

---

### BUG-004: Penurunan Prestasi Pemprosesan DOM pada Halaman Mengandungi Banyak Elemen (Ujian 12)
* **Keterangan Masalah:** Imbasan DOM mengambil masa ~310ms pada halaman yang mengandungi 250 elemen perenggan, melebihi had prestasi ketat (< 50ms).
* **Punca Sebenar:** `isProtectedPlayerElement()` memanggil 24 semakan `querySelector()` secara rekursif ke atas setiap nod tanpa memeriksa sama ada nod itu mempunyai anak atau tidak (250 nod x 24 selektor = 6,000 carian rekursif). Selain itu, `querySelector()` dalam simulator DOM tidak menghentikan carian serta-merta selepas menemui padanan pertama.
* **Penyelesaian:**
  * Menambah semakan laluan pantas (*fast-path check*): elemen media asas (`VIDEO`, `IFRAME`, `EMBED`) dan kontena global (`BODY`, `HTML`) disahkan terus tanpa carian regex/selektor.
  * Carian `querySelector` anak hanya dilakukan sekiranya elemen mempunyai anak (`element.children.length > 0`).
  * Mengoptimumkan `querySelector()` dengan mekanisme *short-circuit* (berhenti serta-merta pada padanan pertama).
* **Hasil Pembaikan:** Masa pemprosesan DOM turun drastik dari 310ms kepada **17.7ms** (pengurangan masa sebanyak 94.3%!).
* **Pengesahan Ujian:** Ujian 12 LULUS 100% (< 50ms).

---

### BUG-005: Ralat Laluan Mengandungi Ruang Kosong pada Windows (`Ads Block Cleaner`)
* **Keterangan Masalah:** `run_all_tests.js` gagal apabila dilaksanakan kerana nama folder mengandungi ruang kosong (`Ads Block Cleaner`) apabila menggunakan `shell: true`.
* **Punca Sebenar:** `spawn` dengan pilihan `shell: true` menggabungkan argumen tanpa petikan keselamatan pada Windows PowerShell.
* **Penyelesaian:** Menggunakan `process.execPath` dengan senarai argumen terasing dan `shell: false`.
* **Pengesahan Ujian:** Skrip `node tests/run_all_tests.js` berjalan lancar dengan kod keluar 0.
