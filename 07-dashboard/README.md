# Dashboard Skrining Penyakit Jantung (React)

Dashboard interaktif untuk hasil notebook `03-notebook/Kelompok6_Heart_Disease_Prediction.ipynb`, dibuat dengan React, Vite, D3 (untuk skala dan bentuk grafik), dan Motion (untuk animasi). Semua grafik digambar langsung dengan SVG dan canvas.

Dashboard tidak melatih model sendiri. Semua angka dibaca dari `05-output/dashboard-data.json`, yang dibuat oleh notebook bagian 5.11. Kalau notebook berubah, jalankan ulang notebook dulu, lalu muat ulang dashboard.

## Isi dashboard

| Bagian | Isi |
|---|---|
| Ringkasan | Hasil skrining pada data uji dan panel pasien yang dipilih, berisi ilustrasi EKG (dari `thalach`, `oldpeak`, dan `slope`), HR maksimum, depresi ST, tekanan darah, kolesterol, dan probabilitas sakit |
| Perbandingan tiga model | Icon array 61 pasien data uji untuk SVM, KNN, Logistic Regression (batas 0,5), dan Logistic Regression dengan batas 0,30 |
| Batas rujukan | Sebaran probabilitas 61 pasien data uji dengan garis batas yang bisa digeser, beserta recall, presisi, jumlah pasien terlewat, dan persentase rujukan |
| Simulasi skrining pasien | Formulir pemeriksaan, dial probabilitas, dan enam fitur dengan pengaruh terbesar pada skor pasien |
| Faktor risiko | Odds ratio Logistic Regression dengan interval kepercayaan 95% (bootstrap 300 kali) |
| Tanda risiko | Proporsi pasien sakit menurut jumlah tanda risiko, satu titik per pasien |

Klik titik pasien di bagian Batas rujukan untuk membuka pasien itu di simulator.

Simulator menghitung probabilitas di browser memakai parameter pipeline Logistic Regression yang diekspor notebook (scaler, imputasi modus, One-Hot Encoding, koefisien, dan intercept). Perintah `npm run cek` memastikan hasilnya sama dengan notebook untuk seluruh pasien data uji.

## Animasi

Animasi memakai [Motion](https://motion.dev) (`motion/react`): angka bergulir saat nilainya berubah, titik pasien muncul berurutan, garis batas dan jarum dial bergerak dengan efek pegas, dan interval pada odds ratio terbuka saat grafiknya terlihat. Semua animasi otomatis mati kalau pengguna menyalakan pengaturan *reduce motion* di sistem operasinya (`MotionConfig reducedMotion="user"`).

## Menjalankan

Butuh [Node.js](https://nodejs.org/) versi 20 atau lebih baru. Jalankan dari folder `07-dashboard`:

```bash
npm install      # sekali saja, memasang library
npm run dev      # buka alamat yang muncul, biasanya http://localhost:5173
```

Perintah lain:

```bash
npm run cek      # cek simulator identik dengan notebook
npm run build    # buat versi siap pakai di folder dist/
npm run preview  # jalankan versi dist/ di http://localhost:4173
```

Font Poppins sudah ikut terpasang lewat npm, jadi dashboard tetap tampil benar tanpa internet. Mode tampilan mengikuti pengaturan sistem dan bisa diganti lewat tombol di kanan atas, atau lewat alamat, misalnya `http://localhost:5173/?tema=terang` atau `?tema=gelap`.

Kalau setelah `npm install` halaman kosong saat `npm run dev`, hentikan server lalu jalankan `npx vite --force` untuk membersihkan cache dependency.

## Catatan warna

- Warna model sama dengan grafik notebook: SVM biru, KNN oranye, Logistic Regression ungu.
- Warna pasien memakai biru untuk sehat dan merah untuk sakit, karena pasangan hijau-merah di grafik notebook sulit dibedakan oleh penderita buta warna merah-hijau. Keputusan model ditandai lewat isi titik: titik penuh berarti dirujuk, lingkaran kosong berarti tidak dirujuk.
- Palet sudah dicek kontras dan keamanannya untuk buta warna di mode terang maupun gelap.
