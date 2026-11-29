# Draf Laporan dan Slide: Fase 3 (Modeling)

Draf ini adalah bahan untuk laporan PDF dan slide presentasi. Semua angka diambil dari output notebook `03-notebook/Kelompok6_Heart_Disease_Prediction.ipynb` (section Fase 3). Kalau notebook berubah, angka di sini perlu dicek ulang.

## Bab 2 Metodologi: Algoritma Klasifikasi

### 2.10 Support Vector Machine (SVM)

*Support Vector Machine* mencari batas pemisah (*hyperplane*) antara pasien sehat dan pasien sakit jantung dengan *margin* selebar mungkin terhadap pasien terdekat dari kedua kelas. Pasien yang berada paling dekat dengan batas disebut *support vector*, dan hanya pasien-pasien ini yang menentukan letak batas. Tiga parameter utama SVM adalah:

- `kernel`, yaitu bentuk batas. Kernel linear menghasilkan batas berupa bidang datar, sedangkan kernel *Radial Basis Function* (RBF) memungkinkan batas yang melengkung.
- `C`, yaitu besarnya hukuman terhadap kesalahan di data latih. Nilai `C` yang besar membuat model berusaha mengklasifikasikan semua data latih dengan benar sehingga berisiko *overfitting*, sedangkan nilai `C` yang kecil menghasilkan margin yang lebih lebar dan model yang lebih sederhana.
- `gamma` (khusus kernel RBF), yaitu jangkauan pengaruh satu data. Nilai `gamma` yang besar membuat batas sangat berliku mengikuti data satu per satu.

Model dibangun dengan `SVC(probability=True, random_state=42)` agar dapat menghasilkan probabilitas yang dibutuhkan kurva ROC. Sejak scikit-learn 1.9, parameter `probability` berstatus *deprecated* dengan pengganti `CalibratedClassifierCV`. Versi yang digunakan (1.9.1) masih mendukung parameter ini, sehingga contoh kode pada panduan tugas tetap diikuti.

### 2.11 K-Nearest Neighbors (KNN)

*K-Nearest Neighbors* tidak membangun persamaan. Untuk menilai seorang pasien, KNN mencari `k` pasien di data latih dengan profil medis paling mirip (jarak Euclidean terdekat), lalu mengambil diagnosis mayoritas dari tetangga tersebut. Parameter `n_neighbors` menentukan jumlah tetangga, sedangkan `weights` menentukan apakah semua tetangga memiliki suara yang sama (`uniform`) atau tetangga yang lebih dekat memiliki suara lebih besar (`distance`). Karena berbasis jarak, KNN sangat sensitif terhadap skala fitur. Tanpa *feature scaling*, jarak antar pasien hampir seluruhnya ditentukan oleh kolesterol yang bernilai ratusan.

### 2.12 Logistic Regression

*Logistic Regression* menghitung skor linear dari seluruh fitur, lalu mengubahnya menjadi probabilitas sakit dengan fungsi sigmoid:

$$P(\text{sakit}) = \frac{1}{1 + e^{-(\beta_0 + \beta_1 x_1 + \dots + \beta_n x_n)}}$$

Setiap koefisien $\beta$ menunjukkan arah dan kekuatan pengaruh satu fitur terhadap peluang sakit, sehingga model ini mudah diinterpretasikan secara klinis. Parameter `C` mengatur kekuatan regularisasi: nilai `C` yang kecil menekan koefisien mendekati nol untuk mencegah *overfitting*.

Panduan tugas memberi pilihan antara *Naïve Bayes* dan *Logistic Regression* sebagai model ketiga. *Logistic Regression* dipilih karena koefisiennya dapat dipakai langsung untuk analisis faktor risiko, dan karena *Naïve Bayes* mengasumsikan setiap fitur saling independen, padahal beberapa fitur pada dataset ini saling berkaitan (misalnya `oldpeak` dan `slope` dengan korelasi -0,58).

### 2.13 Pipeline dan Validasi Model Baseline

Setiap algoritma digabungkan dengan *preprocessor* dari tahap persiapan data dalam satu `Pipeline` (*preprocessor* lalu model). Dengan susunan ini, statistik *preprocessing* selalu dihitung ulang hanya dari data yang sedang dipakai untuk melatih, termasuk di setiap *fold* saat *cross-validation*.

Ketiga model pertama-tama dilatih dengan parameter bawaan (*baseline*) dan dinilai menggunakan *Stratified 5-Fold Cross-Validation* (`shuffle=True`, `random_state=42`) pada 241 pasien data latih. Data latih dibagi menjadi lima *fold* dengan proporsi pasien sakit yang sama. Model dilatih lima kali, dan setiap kali satu *fold* dipakai sebagai data validasi. Data uji tidak digunakan sama sekali pada tahap ini.

| Model | Recall | Precision | F1-Score | Accuracy | ROC-AUC | Recall data latih |
|---|---|---|---|---|---|---|
| SVM | 0,78 ± 0,10 | 0,85 ± 0,08 | 0,81 ± 0,04 | 0,83 ± 0,03 | 0,90 ± 0,04 | 0,88 |
| KNN | 0,80 ± 0,08 | 0,83 ± 0,08 | 0,81 ± 0,02 | 0,83 ± 0,02 | 0,88 ± 0,04 | 0,86 |
| Logistic Regression | 0,78 ± 0,07 | 0,84 ± 0,07 | 0,81 ± 0,03 | 0,83 ± 0,02 | 0,90 ± 0,04 | 0,84 |

Nilai pada tabel adalah rata-rata ± standard deviation dari lima *fold* validasi (Gambar `05-output/figures/fase-3-baseline-cv.png`).

Ketiga model *baseline* memiliki performa yang hampir sama. Recall sebesar 0,78 sampai 0,80 berarti sekitar satu dari lima pasien sakit pada data validasi terdeteksi sebagai sehat, sehingga masih perlu ditingkatkan untuk kebutuhan skrining. Precision yang lebih tinggi daripada recall menunjukkan bahwa model *baseline* lebih sering melewatkan pasien sakit daripada salah menandai pasien sehat.

Selisih recall antar model paling besar hanya 0,02 (sekitar 2 dari 110 pasien sakit di data latih), jauh lebih kecil dibandingkan variasi antar *fold*. Sebagai contoh, recall SVM berkisar antara 0,64 dan 0,91 tergantung *fold*-nya (Gambar `05-output/figures/fase-3-recall-per-fold.png`). *Fold* yang sulit juga sama untuk ketiga model, sehingga variasi lebih banyak dipengaruhi komposisi pasien daripada algoritma. Recall pada data latih sedikit lebih tinggi daripada recall validasi (selisih 0,06 sampai 0,10), yang menunjukkan *overfitting* ringan dan paling terlihat pada SVM.

## Isi Slide

### Slide: Tiga Model yang Dibandingkan

- SVM: mencari batas pemisah dengan margin terlebar, bisa linear atau melengkung (kernel RBF).
- KNN: menilai pasien dari diagnosis pasien lain yang profil medisnya paling mirip.
- Logistic Regression: menghasilkan probabilitas sakit dan koefisien yang bisa dibaca sebagai faktor risiko.
- Setiap model digabung dengan preprocessing dalam satu Pipeline untuk mencegah data leakage.

Gambar: tidak ada (slide teks, bisa ditambah diagram Pipeline sederhana).

### Slide: Hasil Baseline (5-Fold Cross-Validation)

- Ketiga model setara: F1-Score 0,81 dan ROC-AUC 0,88 sampai 0,90.
- Recall 0,78 sampai 0,80: sekitar 1 dari 5 pasien sakit masih terlewat.
- Selisih antar model lebih kecil daripada variasi antar fold, jadi belum ada pemenang.
- Langkah berikutnya: tuning hyperparameter yang diarahkan untuk menaikkan recall.

Gambar: `fase-3-baseline-cv.png`.

## Referensi Sementara

- Cortes, C., & Vapnik, V. (1995). Support-vector networks. *Machine Learning, 20*(3), 273-297.
- Cover, T., & Hart, P. (1967). Nearest neighbor pattern classification. *IEEE Transactions on Information Theory, 13*(1), 21-27.
- Hosmer, D. W., Lemeshow, S., & Sturdivant, R. X. (2013). *Applied Logistic Regression* (3rd ed.). Wiley.
- Kohavi, R. (1995). A study of cross-validation and bootstrap for accuracy estimation and model selection. *Proceedings of the 14th International Joint Conference on Artificial Intelligence*, 1137-1143.
- Pedregosa, F., dkk. (2011). Scikit-learn: Machine Learning in Python. *Journal of Machine Learning Research, 12*, 2825-2830.
