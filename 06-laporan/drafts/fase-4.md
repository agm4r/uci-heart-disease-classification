# Draf Laporan dan Slide: Fase 4 (Model Evaluation & Improvement)

Draf ini adalah bahan untuk laporan PDF dan slide presentasi. Semua angka diambil dari output notebook `03-notebook/Kelompok6_Heart_Disease_Prediction.ipynb` (section Fase 4). Kalau notebook berubah, angka di sini perlu dicek ulang.

## Bab 2 Metodologi: Hyperparameter Tuning

### 2.14 GridSearchCV

*Hyperparameter tuning* dilakukan dengan `GridSearchCV`, yaitu mencoba setiap kombinasi parameter pada daftar yang ditentukan dan menilai setiap kombinasi dengan *Stratified 5-Fold Cross-Validation* yang sama dengan tahap *baseline*. Seluruh proses hanya menggunakan data latih. Data uji baru dipakai satu kali setelah parameter terbaik ditetapkan.

| Model | Parameter | Nilai yang dicoba | Jumlah kombinasi |
|---|---|---|---|
| SVM | `kernel`, `C`, `gamma` | `kernel`: linear, rbf; `C`: 0,01; 0,1; 1; 10; 100; `gamma` (khusus rbf): scale; 0,001; 0,01; 0,1; 1 | 30 |
| KNN | `n_neighbors`, `weights` | `n_neighbors`: bilangan ganjil 1 sampai 31; `weights`: uniform, distance | 32 |
| Logistic Regression | `C` | 0,001; 0,01; 0,1; 1; 10; 100 | 6 |

Parameter terbaik dipilih berdasarkan **recall** (`refit="recall"`), sesuai fokus klinis untuk meminimalkan *False Negative*. Precision, F1-Score, accuracy, dan ROC-AUC dicatat untuk setiap kombinasi. Sebagai pengaman, metrik pemilihan akan diganti ke F1-Score apabila parameter terbaik versi recall memiliki precision di bawah 0,70, yang menandakan model menebak hampir semua pasien sebagai sakit. Pengecekan menunjukkan kondisi ini tidak terjadi.

## Bab 3 Hasil dan Pembahasan: Evaluasi Model

### 3.1 Hasil Hyperparameter Tuning

| Model | Parameter terbaik | Recall baseline | Recall tuning | Precision tuning | F1-Score tuning | ROC-AUC tuning |
|---|---|---|---|---|---|---|
| SVM | `C=10`, `gamma=0,01`, `kernel=rbf` | 0,78 | 0,80 | 0,87 | 0,83 | 0,90 |
| KNN | `n_neighbors=3`, `weights=uniform` | 0,80 | 0,82 | 0,82 | 0,81 | 0,86 |
| Logistic Regression | `C=0,1` | 0,78 | 0,79 | 0,88 | 0,83 | 0,91 |

Nilai pada tabel adalah rata-rata dari lima *fold* validasi pada data latih.

Tuning menaikkan recall sebesar 0,01 sampai 0,02, sedangkan kenaikan yang lebih besar terjadi pada precision (SVM dari 0,85 ke 0,87 dan Logistic Regression dari 0,84 ke 0,88). Precision parameter terpilih berada di 0,82 sampai 0,88, sehingga tidak ada model yang degenerate dan recall tetap digunakan sebagai metrik pemilihan.

Grafik hasil tuning (Gambar `05-output/figures/fase-4-tuning.png`) memperlihatkan pengaruh setiap parameter:

- **SVM:** `C=0,01` menghasilkan recall 0 untuk semua nilai `gamma` karena regularisasi terlalu kuat, sehingga model menyatakan semua pasien sehat. `gamma=1` menurunkan recall ke 0,19 sampai 0,32 karena model terlalu mengikuti data latih. Kombinasi terbaik berada pada `C` 1 sampai 10 dengan `gamma` 0,001 sampai 0,01. Kernel linear terbaik mencapai recall 0,78, tidak jauh berbeda dari kernel RBF terbaik (0,80).
- **KNN:** recall mencapai puncak pada `k=3` (0,82), lalu menurun perlahan hingga sekitar 0,74 seiring bertambahnya `k`, sedangkan precision meningkat. Pada `k=3`, bobot `uniform` dan `distance` menghasilkan skor yang identik.
- **Logistic Regression:** `C=0,001` hanya menghasilkan recall 0,27 karena koefisien ditekan mendekati nol. Recall mencapai puncak pada `C=0,1` (0,79) dan relatif datar untuk nilai `C` yang lebih besar.

Temuan ini juga menunjukkan bahaya memilih model hanya berdasarkan accuracy: model yang menyatakan semua pasien sehat tetap memperoleh accuracy sekitar 54% walaupun tidak mendeteksi satu pun pasien sakit.

### 3.2 Confusion Matrix dan Implikasi Klinis

Evaluasi akhir dilakukan satu kali pada 61 pasien data uji (28 sakit dan 33 sehat) menggunakan model terbaik dari setiap algoritma (Gambar `05-output/figures/fase-4-confusion-matrix.png`).

| Model | TP | FN | TN | FP |
|---|---|---|---|---|
| SVM | 21 | 7 | 30 | 3 |
| KNN | 22 | 6 | 29 | 4 |
| Logistic Regression | 22 | 6 | 30 | 3 |

Dari sisi klinis, ketiga model masih melewatkan 6 sampai 7 dari 28 pasien sakit (*False Negative*), artinya sekitar satu dari lima pasien sakit jantung berpotensi pulang dengan hasil skrining "sehat". Sebaliknya, hanya 3 sampai 4 dari 33 pasien sehat yang dirujuk tanpa perlu (*False Positive*). Dengan batas keputusan bawaan (probabilitas 0,5), jumlah *False Negative* sekitar dua kali jumlah *False Positive*. Untuk sistem skrining, perbandingan ini kurang tepat, karena biaya melewatkan pasien sakit jauh lebih besar daripada biaya pemeriksaan lanjutan yang tidak perlu. Perbedaan antar model hanya satu pasien, setara 3,6 poin persen recall pada 28 pasien sakit.

### 3.3 Classification Report

| Model | Accuracy | Precision kelas 1 | Recall kelas 1 | F1-Score kelas 1 | Recall kelas 0 |
|---|---|---|---|---|---|
| SVM | 0,84 | 0,88 | 0,75 | 0,81 | 0,91 |
| KNN | 0,84 | 0,85 | 0,79 | 0,81 | 0,88 |
| Logistic Regression | 0,85 | 0,88 | 0,79 | 0,83 | 0,91 |

Recall kelas sakit jantung (0,75 sampai 0,79) lebih rendah daripada recall kelas sehat (0,88 sampai 0,91), sehingga ketiga model lebih mudah mengenali pasien sehat daripada pasien sakit. Precision kelas sakit yang tinggi (0,85 sampai 0,88) menunjukkan bahwa sebagian besar pasien yang ditandai model memang sakit. Accuracy pada data uji (0,84 sampai 0,85) sejalan dengan hasil *cross-validation* (0,83), sehingga model tidak mengalami *overfitting* terhadap data latih.

### 3.4 ROC Curve dan AUC

| Model | ROC-AUC data uji |
|---|---|
| SVM | 0,906 |
| KNN | 0,873 |
| Logistic Regression | 0,923 |

Ketiga model memiliki daya pisah yang baik (Gambar `05-output/figures/fase-4-roc.png`). Logistic Regression memiliki AUC tertinggi. Kurva KNN terdiri dari beberapa garis lurus karena dengan `k=3` probabilitas yang dihasilkan hanya bernilai 0, 1/3, 2/3, atau 1, sehingga batas keputusannya sulit diatur. Kurva Logistic Regression dan SVM mencapai recall 1,0 pada *False Positive Rate* sekitar 0,36 dan 0,45, yang menunjukkan bahwa batas keputusan yang lebih rendah dapat meningkatkan deteksi pasien sakit dengan konsekuensi bertambahnya rujukan.

### 3.5 Perbandingan dan Pemilihan Model

| Model | CV Recall | CV Precision | CV F1 | CV ROC-AUC | Uji Recall | Uji Precision | Uji F1 | Uji ROC-AUC | Uji FN |
|---|---|---|---|---|---|---|---|---|---|
| SVM | 0,800 | 0,868 | 0,828 | 0,905 | 0,750 | 0,875 | 0,808 | 0,906 | 7 |
| KNN | 0,818 | 0,817 | 0,814 | 0,860 | 0,786 | 0,846 | 0,815 | 0,873 | 6 |
| Logistic Regression | 0,791 | 0,884 | 0,831 | 0,909 | 0,786 | 0,880 | 0,830 | 0,923 | 6 |

Model dipilih terutama berdasarkan hasil *cross-validation*, sedangkan data uji berfungsi sebagai konfirmasi. Selisih recall *cross-validation* antar model paling besar 0,027 (sekitar 3 dari 110 pasien sakit), lebih kecil daripada variasi antar *fold* (standard deviation 0,07 sampai 0,10), sehingga dari sisi recall ketiga model dapat dianggap setara. Penentu berikutnya adalah metrik pendukung: Logistic Regression memiliki precision, F1-Score, dan ROC-AUC *cross-validation* tertinggi. Hasil data uji mengonfirmasi urutan ini, dan Logistic Regression juga memiliki koefisien yang dapat diinterpretasikan sebagai faktor risiko.

Berdasarkan pertimbangan tersebut, **Logistic Regression dengan `C=0,1`** dipilih sebagai model rekomendasi. Kekurangannya, dengan batas keputusan bawaan 0,5 model ini masih melewatkan 6 dari 28 pasien sakit pada data uji. Kekurangan ini ditangani melalui pengaturan batas keputusan skrining pada subbab berikutnya.

## Isi Slide

### Slide: Tuning dengan GridSearchCV

- SVM (30 kombinasi `C`, `kernel`, `gamma`), KNN (32 kombinasi `n_neighbors`, `weights`), Logistic Regression (6 nilai `C`).
- Dipilih berdasarkan recall dengan 5-Fold CV, precision diawasi agar model tidak menebak semua pasien sakit.
- Parameter terbaik: SVM `C=10`, `gamma=0,01`, rbf; KNN `k=3`; Logistic Regression `C=0,1`.
- Tuning menaikkan recall 0,01 sampai 0,02 dan precision sampai 0,04.

Gambar: `fase-4-tuning.png`.

### Slide: Hasil pada Data Uji

- 61 pasien yang belum pernah dilihat model (28 sakit, 33 sehat).
- Logistic Regression: recall 0,79, precision 0,88, AUC 0,923 (terbaik).
- Masih ada 6 pasien sakit yang terlewat (FN), dua kali jumlah rujukan tidak perlu (FP = 3).
- Logistic Regression dipilih: performa setara atau lebih baik dan bisa dijelaskan ke dokter.

Gambar: `fase-4-confusion-matrix.png` dan `fase-4-roc.png`.

## Referensi Sementara

- Fawcett, T. (2006). An introduction to ROC analysis. *Pattern Recognition Letters, 27*(8), 861-874.
- Pedregosa, F., dkk. (2011). Scikit-learn: Machine Learning in Python. *Journal of Machine Learning Research, 12*, 2825-2830.
