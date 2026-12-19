# Prediksi Penyakit Jantung dengan Machine Learning

Tugas kelompok mata kuliah Machine Learning, Studi Kasus 4: Diagnosis Penyakit Jantung (Heart Disease UCI Dataset).

Kami membandingkan tiga model klasifikasi, yaitu Support Vector Machine (SVM), K-Nearest Neighbors (KNN), dan Logistic Regression, untuk skrining awal pasien yang berisiko sakit jantung dari data pemeriksaan medis. Metrik utamanya adalah recall kelas sakit jantung, karena pasien sakit yang terlewat lebih berbahaya daripada pasien sehat yang ikut dirujuk.

## Disusun Oleh

Kelompok 6

| Nama | NIM |
|---|---|
| Wulandari | 41524120013 |
| Dio Pratama | 41524120002 |
| Agmar Putra | 41524120001 |
| Dandy Fadhil | 41524120011 |

Dosen pengampu: Mohamad Yusuf, S.Kom., M.C.S.
Program Studi Teknik Informatika, Fakultas Ilmu Komputer, Universitas Mercu Buana, 2026.

## Hasil Utama

Hasil pada 61 pasien data uji (28 sakit dan 33 sehat) dengan batas probabilitas bawaan 0,5:

| Model | Recall | Precision | F1-Score | ROC-AUC |
|---|---|---|---|---|
| SVM | 0,750 | 0,875 | 0,808 | 0,906 |
| KNN | 0,786 | 0,846 | 0,815 | 0,873 |
| Logistic Regression | 0,786 | 0,880 | 0,830 | 0,923 |

Logistic Regression dipilih sebagai model akhir. Untuk skrining, batas probabilitasnya diturunkan ke 0,30 berdasarkan data latih. Dengan batas ini recall naik menjadi 0,93 (26 dari 28 pasien sakit terdeteksi), sedangkan pasien sehat yang ikut dirujuk bertambah dari 3 menjadi 11.

Faktor risiko terkuat adalah jumlah pembuluh darah yang menyempit (`ca`), tipe nyeri dada (`cp`), dan hasil tes thalium (`thal`). Kolesterol dan tekanan darah ternyata prediktor yang lemah pada dataset ini.

## Dokumen

| Dokumen | Lokasi |
|---|---|
| Laporan teknis dan bisnis | [PDF](06-laporan/Laporan_Heart_Disease.pdf), [DOCX](06-laporan/Laporan_Heart_Disease.docx) |
| Slide presentasi | [PDF](06-laporan/Slide_Heart_Disease.pdf) |
| Notebook | [ipynb](03-notebook/Kelompok6_Heart_Disease_Prediction.ipynb), [PDF](03-notebook/Kelompok6_Heart_Disease_Prediction.pdf) |
| Dashboard interaktif | [07-dashboard](07-dashboard/README.md) |

## Struktur Folder

```
01-panduan-tugas/    panduan tugas dari dosen
02-dataset/          heart_disease.csv (dataset utama dari Kaggle)
                     uci-cleveland-asli.data (data UCI asli, bukti koreksi label)
03-notebook/         notebook utama beserta versi PDF
05-output/           grafik dan data dashboard yang dihasilkan notebook
06-laporan/          laporan dan slide presentasi
07-dashboard/        dashboard interaktif (React + Vite)
requirements.txt     daftar library Python beserta versinya
```

## Catatan tentang Dataset

1. Label `target` di file CSV versi Kaggle terbalik. Setelah 303 baris dicocokkan dengan data UCI asli, semua baris `target = 1` ternyata pasien sehat. Notebook membalik label ini, sehingga `1` berarti sakit jantung (138 pasien) dan `0` berarti sehat (164 pasien).
2. Arti kode `cp`, `restecg`, `slope`, dan `thal` di halaman Kaggle juga keliru. Kamus data yang benar ada di notebook dan laporan.
3. Ada 1 baris duplikat dan 6 nilai kosong tersembunyi (`thal = 0` sebanyak 2 baris dan `ca = 4` sebanyak 4 baris). Nilai kosong diisi dengan modus data latih di dalam pipeline, supaya tidak terjadi data leakage (informasi data uji bocor ke proses training).

File CSV tidak diubah. Semua koreksi dilakukan lewat kode di notebook, jadi prosesnya bisa diperiksa ulang.

## Menjalankan Notebook

Project ini memakai Python 3.12. Jalankan perintah berikut dari folder utama repo.

Windows:

```bash
py -3.12 -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

macOS atau Linux:

```bash
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Setelah itu, buka `03-notebook/Kelompok6_Heart_Disease_Prediction.ipynb` di VS Code (dengan extension Python dan Jupyter), pilih kernel `.venv`, lalu klik **Run All**.

Notebook juga bisa dijalankan dari terminal:

```bash
cd 03-notebook
jupyter nbconvert --to notebook --execute --inplace Kelompok6_Heart_Disease_Prediction.ipynb
```

| Pesan error | Solusi |
|---|---|
| `Running cells with 'Python 3.x' requires the ipykernel package` | Pilih kernel `.venv` |
| `ModuleNotFoundError: No module named 'sklearn'` | Pastikan kernel `.venv` terpilih, lalu ulangi `pip install -r requirements.txt` |
| `FileNotFoundError: ../02-dataset/heart_disease.csv` | Jalankan notebook dari folder `03-notebook` |

## Menjalankan Dashboard

Butuh Node.js 20 atau lebih baru.

```bash
cd 07-dashboard
npm install
npm run dev
```

Buka alamat yang muncul di terminal, biasanya http://localhost:5173. Penjelasan isi dashboard ada di [07-dashboard/README.md](07-dashboard/README.md).

Model ini adalah alat bantu skrining untuk keperluan pembelajaran dan tidak menggantikan diagnosis dokter.
