# Draf Laporan dan Slide: Fase 5 (Clinical Insight & Deployment Concept)

Draf ini adalah bahan untuk laporan PDF dan slide presentasi. Semua angka diambil dari output notebook `03-notebook/Kelompok6_Heart_Disease_Prediction.ipynb` (section Fase 5). Kalau notebook berubah, angka di sini perlu dicek ulang.

## Bab 3 Hasil dan Pembahasan: Faktor Risiko dan Sistem Skrining

### 3.6 Faktor Risiko dari Koefisien Logistic Regression

Koefisien Logistic Regression menunjukkan arah dan besar pengaruh setiap fitur terhadap peluang sakit dalam skala *log-odds*, sedangkan $e^{\beta}$ (*odds ratio*) menunjukkan kelipatan *odds* sakit. Fitur numerik telah distandarkan sehingga koefisiennya berlaku untuk kenaikan satu standard deviation. Fitur `ca` tidak distandarkan sehingga koefisiennya berlaku untuk setiap tambahan satu pembuluh darah. Fitur biner dan hasil *One-Hot Encoding* menunjukkan pengaruh adanya suatu kondisi (Gambar `05-output/figures/fase-5-koefisien-lr.png`).

| Fitur | Koefisien | Odds ratio | Arti |
|---|---|---|---|
| Jumlah pembuluh menyempit (`ca`) | 0,693 | 2,00 | Per tambahan 1 pembuluh |
| Thalium: *reversible defect* | 0,548 | 1,73 | Dibanding thalium normal (-0,563), *odds* sekitar 3 kali |
| Nyeri dada: *asymptomatic* | 0,548 | 1,73 | Dibanding *typical angina* (-0,198) |
| Laki-laki (`sex`) | 0,481 | 1,62 | |
| Angina saat olahraga (`exang`) | 0,444 | 1,56 | |
| Depresi ST (`oldpeak`) | 0,371 | 1,45 | Per kenaikan sekitar 1,2 mm |
| Segmen ST: *flat* | 0,329 | 1,39 | Dibanding *upsloping* (-0,292) |
| Tekanan darah istirahat (`trestbps`) | 0,115 | 1,12 | Per kenaikan sekitar 18 mm Hg |
| Kolesterol (`chol`) | 0,082 | 1,09 | Per kenaikan sekitar 53 mg/dl |
| Usia (`age`) | -0,031 | 0,97 | Hampir tidak berpengaruh |
| Detak jantung maksimum (`thalach`) | -0,300 | 0,74 | Per kenaikan sekitar 22 denyut per menit |
| Thalium: normal | -0,563 | 0,57 | |

Arah seluruh koefisien sesuai dengan pengetahuan medis, yang sekaligus menjadi bukti tambahan bahwa koreksi label dan kamus data sudah tepat. Usia hampir tidak berpengaruh karena informasinya sudah terwakili oleh fitur lain, terutama detak jantung maksimum (korelasi -0,40).

### 3.7 Permutation Importance

*Permutation Importance* mengukur penurunan performa model ketika nilai satu fitur diacak, sehingga dapat diterapkan pada SVM dan KNN yang tidak memiliki koefisien. Pengacakan dilakukan pada 13 fitur asli di data uji sebanyak 30 kali per fitur, dengan ROC-AUC sebagai ukuran performa. ROC-AUC dipilih karena recall pada 28 pasien sakit terlalu kasar untuk mengukur penurunan kecil (Gambar `05-output/figures/fase-5-permutation-importance.png`).

| Fitur | SVM | KNN | Logistic Regression | Rata-rata |
|---|---|---|---|---|
| Jumlah pembuluh menyempit (`ca`) | 0,100 | 0,070 | 0,083 | 0,084 |
| Tipe nyeri dada (`cp`) | 0,028 | 0,011 | 0,034 | 0,024 |
| Depresi ST (`oldpeak`) | 0,015 | 0,035 | 0,013 | 0,021 |
| Detak jantung maksimum (`thalach`) | 0,007 | 0,020 | 0,015 | 0,014 |
| Tekanan darah istirahat (`trestbps`) | 0,000 | 0,029 | 0,010 | 0,013 |
| Laki-laki (`sex`) | 0,006 | 0,030 | 0,001 | 0,012 |
| Angina saat olahraga (`exang`) | 0,008 | 0,021 | 0,003 | 0,011 |
| Hasil tes thalium (`thal`) | 0,013 | 0,010 | 0,009 | 0,010 |
| Kolesterol (`chol`) | -0,001 | 0,004 | 0,002 | 0,002 |

Nilai pada tabel adalah rata-rata penurunan ROC-AUC saat fitur diacak.

Fitur `ca` menjadi fitur terpenting pada ketiga model. SVM dan Logistic Regression sepakat menempatkan `cp` di peringkat kedua, sedangkan KNN lebih bergantung pada `oldpeak`, `sex`, dan `trestbps` karena menghitung jarak dengan bobot yang sama untuk semua fitur. Fitur `thal` memiliki koefisien besar tetapi *permutation importance* yang sedang, karena informasinya sebagian sudah terwakili oleh fitur lain yang berkaitan. Kolesterol hampir tidak digunakan oleh ketiga model. Karena data uji hanya berisi 61 pasien, urutan di luar tiga besar sebaiknya dibaca sebagai gambaran kasar.

### 3.8 Interpretasi Medis Faktor Risiko

| Faktor risiko | Interpretasi medis |
|---|---|
| Jumlah pembuluh menyempit (`ca`) | Fluoroskopi memperlihatkan pembuluh koroner utama yang mengalami kalsifikasi atau penyempitan. Semakin banyak pembuluh yang terlibat, semakin luas aterosklerosis koroner. |
| Nyeri dada *asymptomatic* (`cp = 0`) | Sebanyak 73% pasien tanpa nyeri dada khas ternyata sakit. Penyakit jantung koroner dapat berlangsung tanpa gejala khas (*silent ischemia*), sehingga ketiadaan nyeri dada khas bukan tanda aman. |
| Thalium *reversible defect* (`thal = 3`) | Menunjukkan area otot jantung yang kekurangan aliran darah saat diberi beban tetapi pulih saat istirahat, yaitu tanda iskemia akibat penyempitan arteri koroner. |
| Depresi ST dan segmen ST *flat* | Depresi segmen ST saat latihan, terutama dengan segmen ST datar atau menurun, merupakan tanda klasik iskemia miokard pada uji latih jantung. |
| Angina saat olahraga (`exang`) | Menandakan kebutuhan oksigen otot jantung saat aktivitas melebihi pasokan dari arteri koroner yang menyempit. |
| Detak jantung maksimum rendah (`thalach`) | Jantung dengan aliran darah terganggu tidak mampu mencapai detak maksimum setinggi jantung sehat saat tes latihan. |
| Jenis kelamin laki-laki | Laki-laki berisiko lebih tinggi terkena penyakit jantung koroner pada usia lebih muda dibanding perempuan sebelum menopause. |
| Kolesterol dan tekanan darah | Merupakan faktor risiko jangka panjang yang mendorong terbentuknya penyakit, bukan penanda penyakit yang sedang ada, sehingga kurang mampu membedakan pasien yang sudah dirujuk karena keluhan jantung. |

Panduan tugas menduga kolesterol dan tekanan darah sebagai prediktor terkuat. Hasil ketiga model tidak mendukung dugaan tersebut pada dataset ini, sejalan dengan korelasi lemah pada tahap EDA (0,08 dan 0,15). Prediktor terkuat justru berasal dari pemeriksaan yang langsung menilai kondisi jantung saat ini, yaitu fluoroskopi (`ca`), tes thalium (`thal`), dan uji latih jantung (`oldpeak`, `thalach`, `exang`), ditambah pola keluhan nyeri dada (`cp`).

### 3.9 Kombinasi Faktor Risiko

Lima tanda risiko dipilih dari faktor terkuat, yaitu `ca` ≥ 1, `thal` = 3, `cp` = 0, `exang` = 1, dan `oldpeak` ≥ 2 mm. Proporsi pasien sakit dihitung berdasarkan jumlah tanda yang dimiliki setiap pasien pada seluruh 302 pasien (Gambar `05-output/figures/fase-5-kombinasi-risiko.png`).

| Jumlah tanda risiko | Jumlah pasien | Pasien sakit | Proporsi sakit |
|---|---|---|---|
| 0 | 74 | 4 | 5% |
| 1 | 81 | 15 | 19% |
| 2 | 48 | 27 | 56% |
| 3 | 47 | 41 | 87% |
| 4 | 37 | 36 | 97% |
| 5 | 15 | 15 | 100% |

Pasien tanpa tanda risiko hampir seluruhnya sehat, sedangkan 92 dari 99 pasien (93%) dengan tiga tanda atau lebih menderita penyakit jantung. Perhitungan ini bersifat deskriptif dan belum diuji pada data baru, sehingga perlu divalidasi sebelum dijadikan protokol.

### 3.10 Konsep Sistem Skrining

Dengan batas keputusan bawaan 0,5, model terpilih masih melewatkan 6 dari 28 pasien sakit pada data uji. Untuk keperluan skrining, batas keputusan diturunkan. Batas dipilih tanpa melihat data uji, menggunakan probabilitas *out-of-fold* data latih hasil `cross_val_predict` dengan lima *fold* yang sama. Dari calon batas 0,50 sampai 0,15, dipilih batas tertinggi yang menghasilkan recall minimal 0,90, yaitu **0,30** (recall *out-of-fold* 0,91 dan precision 0,71) (Gambar `05-output/figures/fase-5-batas-skrining.png`).

| Data uji | Recall | Precision | Accuracy | FN (sakit terlewat) | FP (rujukan tambahan) | Pasien dirujuk |
|---|---|---|---|---|---|---|
| Batas bawaan 0,5 | 0,79 | 0,88 | 0,85 | 6 | 3 | 25 |
| Batas skrining 0,30 | 0,93 | 0,70 | 0,79 | 2 | 11 | 37 |

Batas 0,30 menurunkan jumlah pasien sakit yang terlewat dari 6 menjadi 2, dengan konsekuensi rujukan pasien sehat bertambah dari 3 menjadi 11. Setiap tambahan satu pasien sakit yang terdeteksi diimbangi dengan sekitar dua pemeriksaan lanjutan pada pasien sehat, suatu pertukaran yang masuk akal untuk penyakit yang dapat berakibat fatal. Hasil pada data uji (recall 0,93) sejalan dengan perkiraan dari data latih (0,91).

Sistem skrining menggunakan tiga zona risiko:

| Zona | Probabilitas sakit | Tindak lanjut | Pasien data uji | Proporsi sakit |
|---|---|---|---|---|
| Risiko tinggi | ≥ 0,50 | Rujuk prioritas ke spesialis jantung | 25 | 88% |
| Risiko sedang | 0,30 sampai < 0,50 | Jadwalkan pemeriksaan lanjutan non-invasif | 12 | 33% |
| Risiko rendah | < 0,30 | Edukasi faktor risiko dan kontrol rutin | 24 | 8% |

Fungsi skrining juga menampilkan tiga faktor yang paling memberatkan setiap pasien, yang dihitung dari koefisien dikali nilai fitur pasien. Dengan demikian, dokter memperoleh alasan di balik setiap prediksi, misalnya "pembuluh menyempit dan thalium *reversible defect*". Dashboard ringkasan untuk tenaga medis ditampilkan pada Gambar `05-output/figures/fase-5-dashboard.png`.

## Bab 4 Kesimpulan dan Rekomendasi Klinis

### 4.1 Kesimpulan

1. Setelah pembersihan (1 duplikat dihapus, 6 nilai hilang tersembunyi ditandai, dan label `target` yang terbalik dikoreksi berdasarkan data UCI asli), dataset berisi 302 pasien dengan proporsi kelas yang cukup seimbang (46% sakit). Fitur yang paling membedakan pasien sakit dan sehat adalah jumlah pembuluh menyempit, tipe nyeri dada, hasil thalium, depresi ST, angina saat olahraga, dan detak jantung maksimum.
2. Setelah *hyperparameter tuning* dengan GridSearchCV berbasis recall, ketiga model memiliki recall *cross-validation* 0,79 sampai 0,82 dan ROC-AUC data uji 0,87 sampai 0,92. Logistic Regression (`C=0,1`) dipilih sebagai model terbaik secara keseluruhan dengan recall 0,79, precision 0,88, dan ROC-AUC 0,923 pada data uji. Dengan batas skrining 0,30 yang dipilih dari data latih, recall meningkat menjadi 0,93 (26 dari 28 pasien sakit terdeteksi).
3. Faktor risiko utama adalah jumlah pembuluh menyempit, nyeri dada *asymptomatic*, thalium *reversible defect*, depresi ST, angina saat olahraga, detak jantung maksimum yang rendah, dan jenis kelamin laki-laki. Kolesterol dan tekanan darah merupakan prediktor yang lemah pada dataset ini.

### 4.2 Rekomendasi Klinis

1. **Menerapkan skrining tiga zona dengan batas probabilitas 0,30.** Pasien zona tinggi dirujuk prioritas ke spesialis jantung, zona sedang dijadwalkan untuk pemeriksaan lanjutan non-invasif, dan zona rendah mendapatkan edukasi serta kontrol rutin. Karena sekitar 6 dari 10 pasien akan dirujuk, kapasitas pemeriksaan lanjutan seperti tes treadmill dan ekokardiografi perlu disiapkan.
2. **Membuat jalur prioritas bagi pasien dengan tiga tanda risiko atau lebih** (pembuluh menyempit, thalium *reversible defect*, nyeri dada *asymptomatic*, angina saat olahraga, dan depresi ST ≥ 2 mm). Sebanyak 93% pasien pada kelompok ini menderita penyakit jantung.
3. **Tidak menurunkan prioritas pasien hanya karena tidak ada nyeri dada yang khas.** Pasien dengan nyeri dada *asymptomatic* justru merupakan kelompok dengan proporsi sakit tertinggi (73%). Petugas triase perlu dilatih untuk mewaspadai kelompok ini.
4. **Menjadikan uji latih jantung sebagai pemeriksaan kunci.** Empat faktor penting (detak jantung maksimum, depresi ST, kemiringan segmen ST, dan angina saat olahraga) diperoleh dari satu pemeriksaan non-invasif ini. Kolesterol dan tekanan darah tetap dikelola untuk pencegahan jangka panjang, tetapi tidak cukup untuk menyaring pasien yang sedang sakit.
5. **Menggunakan model sebagai pendukung keputusan, bukan pengganti dokter.** Faktor pemberat setiap pasien perlu ditampilkan, kasus pasien sakit yang lolos perlu ditinjau secara berkala, dan model perlu divalidasi ulang dengan data pasien rumah sakit sendiri sebelum digunakan secara rutin.

### 4.3 Keterbatasan dan Saran

- Ukuran data kecil (241 pasien data latih dan 61 pasien data uji), sehingga selisih satu pasien sakit pada data uji sudah mengubah recall sebesar 3,6 poin persen.
- Data berasal dari pasien Cleveland Clinic tahun 1988 yang sudah dirujuk untuk angiografi, dengan proporsi pasien sakit 46%. Pada populasi skrining umum, proporsi pasien sakit jauh lebih rendah sehingga precision akan menurun. Model perlu divalidasi pada data lokal.
- Fitur `ca` dan `thal` memerlukan fluoroskopi dan tes thalium yang tidak selalu tersedia pada pemeriksaan awal. Penelitian selanjutnya disarankan membangun model terpisah untuk skrining tahap pertama yang hanya menggunakan data dasar dan uji latih jantung.
- Batas skrining 0,30 baru dikonfirmasi pada 61 pasien data uji dan perlu ditinjau ulang ketika data baru tersedia.
- Hubungan yang ditemukan merupakan asosiasi, bukan hubungan sebab-akibat.

## Isi Slide

### Slide: Faktor Risiko Utama

- Pembuluh menyempit (`ca`) adalah faktor terkuat di ketiga model: setiap tambahan 1 pembuluh menggandakan *odds* sakit.
- Berikutnya: nyeri dada *asymptomatic*, thalium *reversible defect*, depresi ST, angina saat olahraga, dan detak jantung maksimum rendah.
- Kolesterol dan tekanan darah ternyata prediktor lemah, berbeda dengan dugaan awal di panduan.
- Prediktor terkuat berasal dari pemeriksaan yang menilai kondisi jantung saat ini (fluoroskopi, thalium, uji latih).

Gambar: `fase-5-koefisien-lr.png` (atau `fase-5-permutation-importance.png`).

### Slide: Konsep Sistem Skrining

- Batas probabilitas diturunkan dari 0,5 ke 0,30, dipilih dari data latih (bukan data uji).
- Recall naik dari 0,79 ke 0,93: pasien sakit yang terlewat turun dari 6 menjadi 2 dari 28.
- Konsekuensinya, rujukan pasien sehat naik dari 3 menjadi 11.
- Tiga zona tindak lanjut: tinggi (rujuk prioritas), sedang (pemeriksaan terjadwal), rendah (edukasi dan kontrol).

Gambar: `fase-5-batas-skrining.png`.

### Slide: Dashboard untuk Tenaga Medis

- Ringkasan performa model, confusion matrix skrining, dan faktor risiko dalam satu halaman.
- Setiap pasien ditampilkan pada zona risikonya.
- 3 tanda risiko atau lebih: 93% pasien sakit.

Gambar: `fase-5-dashboard.png`.

### Slide: Rekomendasi untuk Rumah Sakit

- Terapkan skrining tiga zona dengan batas 0,30 dan siapkan kapasitas pemeriksaan lanjutan.
- Jalur prioritas untuk pasien dengan 3 tanda risiko atau lebih.
- Jangan menurunkan prioritas pasien tanpa nyeri dada khas, dan jadikan uji latih jantung pemeriksaan kunci.
- Model sebagai pendukung keputusan dokter, divalidasi dulu dengan data lokal.

Gambar: `fase-5-kombinasi-risiko.png`.

### Slide: Kesimpulan

- Logistic Regression terpilih: recall 0,79, precision 0,88, AUC 0,923 pada data uji.
- Dengan batas skrining 0,30: 26 dari 28 pasien sakit terdeteksi (recall 0,93).
- Faktor risiko utama berasal dari pemeriksaan fluoroskopi, thalium, dan uji latih jantung.
- Keterbatasan: data kecil dan berasal dari populasi rujukan, sehingga perlu validasi lokal.

Gambar: tidak ada (slide teks).

## Referensi Sementara

- Breiman, L. (2001). Random forests. *Machine Learning, 45*(1), 5-32.
- Cohn, P. F., Fox, K. M., & Daly, C. (2003). Silent myocardial ischemia. *Circulation, 108*(10), 1263-1277.
- Gibbons, R. J., Balady, G. J., Bricker, J. T., dkk. (2002). ACC/AHA 2002 guideline update for exercise testing. *Circulation, 106*(14), 1883-1892.
- Knuuti, J., Wijns, W., Saraste, A., dkk. (2020). 2019 ESC Guidelines for the diagnosis and management of chronic coronary syndromes. *European Heart Journal, 41*(3), 407-477.
- Pedregosa, F., dkk. (2011). Scikit-learn: Machine Learning in Python. *Journal of Machine Learning Research, 12*, 2825-2830.
