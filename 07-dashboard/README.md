# Dashboard Skrining Penyakit Jantung (React)

Dashboard interaktif untuk hasil notebook `03-notebook/Kelompok6_Heart_Disease_Prediction.ipynb`. Dashboard ini dibuat dengan React, Vite, dan Recharts.

Dashboard tidak melatih model sendiri. Semua angka dibaca dari `05-output/dashboard-data.json`, yang dibuat oleh notebook bagian 5.11. Kalau notebook berubah, jalankan ulang notebook dulu, lalu muat ulang dashboard.

## Isi dashboard

| Bagian | Isi |
|---|---|
| Ringkasan | Recall skrining, pasien sakit terlewat, ROC-AUC, dan jumlah rujukan pada data uji |
| Perbandingan tiga model | Recall, precision, F1-Score, dan ROC-AUC (data uji, CV setelah tuning, atau CV baseline), serta confusion matrix setiap model |
| ROC curve | Kurva ROC ketiga model pada data uji |
| Memilih batas skrining | Slider batas probabilitas beserta akibatnya pada confusion matrix data uji, dan kurva out-of-fold data latih yang dipakai untuk memilih batas 0,30 |
| Zona risiko | Posisi 61 pasien data uji pada zona rendah, sedang, dan tinggi. Klik titik untuk melihat detail pasien atau membukanya di simulator |
| Simulator skrining | Isi hasil pemeriksaan pasien untuk mendapatkan probabilitas, zona, tindak lanjut, dan faktor pemberat |
| Faktor risiko | Koefisien Logistic Regression dan permutation importance ketiga model |
| Kombinasi tanda risiko | Proporsi pasien sakit berdasarkan jumlah tanda risiko |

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

Mode tampilan mengikuti pengaturan sistem (terang atau gelap) dan bisa diganti lewat tombol di kanan atas. Mode juga bisa dipaksa lewat alamat, misalnya `http://localhost:5173/?tema=terang`, yang berguna saat presentasi atau mengambil screenshot.

## Catatan warna

- Warna model sama dengan grafik notebook: SVM biru, KNN oranye, Logistic Regression ungu.
- Warna kelas di dashboard memakai **biru untuk sehat dan merah untuk sakit**, bukan hijau-merah seperti grafik notebook, karena pasangan hijau-merah sulit dibedakan oleh penderita buta warna merah-hijau (deuteranopia). Pasien sehat dan sakit juga dibedakan dengan bentuk titik (lingkaran dan segitiga).
- Semua palet sudah dicek kontras dan keamanannya untuk buta warna, baik di mode terang maupun gelap.
