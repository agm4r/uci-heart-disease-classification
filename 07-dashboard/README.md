# Dashboard Skrining Penyakit Jantung (React)

Dashboard interaktif untuk hasil notebook `03-notebook/Kelompok6_Heart_Disease_Prediction.ipynb`, dibuat dengan React, Vite, dan D3 (untuk skala dan bentuk grafik). Semua grafik digambar langsung dengan SVG dan canvas.

Dashboard tidak melatih model sendiri. Semua angka dibaca dari `05-output/dashboard-data.json`, yang dibuat oleh notebook bagian 5.11. Kalau notebook berubah, jalankan ulang notebook dulu, lalu muat ulang dashboard.

## Isi dashboard

| Bagian | Isi |
|---|---|
| Ringkasan dan pasien yang ditampilkan | Hasil skrining pada data uji, ilustrasi EKG saat puncak uji latih (dibentuk dari `thalach`, `oldpeak`, dan `slope` pasien), serta nilai HR maksimum, depresi ST, tekanan darah, kolesterol, dan probabilitas sakit |
| Perbandingan tiga model | Icon array 61 pasien data uji untuk SVM, KNN, Logistic Regression (batas 0,5), dan Logistic Regression dengan batas 0,30. Ada juga ROC curve dengan titik kerja setiap model dan tabel cross-validation sebelum dan sesudah tuning |
| Batas rujukan | Sebaran probabilitas 61 pasien data uji dengan garis batas yang bisa digeser, diagram alur pasien, dan kurva recall serta presisi out-of-fold data latih yang dipakai untuk memilih batas 0,30 |
| Simulasi skrining pasien | Formulir pemeriksaan, dial probabilitas, dan grafik kontribusi setiap pemeriksaan terhadap skor pasien |
| Faktor risiko | Forest plot odds ratio Logistic Regression dengan interval kepercayaan 95% (bootstrap 300 kali), dan permutation importance ketiga model |
| Kombinasi tanda risiko | Proporsi pasien sakit menurut jumlah tanda risiko, satu titik per pasien |

Klik titik pasien di bagian Batas rujukan untuk menampilkan pasien itu di bagian atas dan di simulator.

Simulator menghitung probabilitas di browser memakai parameter pipeline Logistic Regression yang diekspor notebook (scaler, imputasi modus, One-Hot Encoding, koefisien, dan intercept). Perintah `npm run cek` memastikan hasilnya sama dengan notebook untuk seluruh pasien data uji.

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
