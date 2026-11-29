// Kamus klinis yang dipakai di banyak komponen (arti kode sesuai koreksi di notebook Fase 1)

export const LABEL = {
  cp: { 0: "Asymptomatic", 1: "Atypical angina", 2: "Non-anginal pain", 3: "Typical angina" },
  slope: { 0: "Downsloping", 1: "Flat", 2: "Upsloping" },
  restecg: { 0: "Kemungkinan hipertrofi LV", 1: "Normal", 2: "Kelainan ST-T" },
  thal: { 1: "Fixed defect", 2: "Normal", 3: "Reversible defect" },
  sex: { 0: "Perempuan", 1: "Laki-laki" },
};

export const CONTOH = {
  "Pasien A": {
    keterangan: "Contoh fiktif: laki-laki 62 tahun, lima tanda risiko lengkap",
    data: { age: 62, sex: 1, cp: 0, trestbps: 140, chol: 268, fbs: 0, restecg: 0, thalach: 128, exang: 1, oldpeak: 2.2, slope: 1, ca: 2, thal: 3 },
  },
  "Pasien B": {
    keterangan: "Contoh fiktif: perempuan 45 tahun, fluoroskopi belum dilakukan",
    data: { age: 45, sex: 0, cp: 2, trestbps: 125, chol: 230, fbs: 0, restecg: 1, thalach: 165, exang: 0, oldpeak: 0.4, slope: 2, ca: null, thal: 2 },
  },
};

// Kelompok fitur menurut jenis pemeriksaan, dipakai untuk forest plot dan formulir
export const KELOMPOK_FITUR = [
  ["Pencitraan jantung", ["ca", "thal_3.0", "thal_1.0", "thal_2.0"]],
  ["Uji latih jantung", ["oldpeak", "exang", "slope_1.0", "slope_0.0", "slope_2.0", "thalach"]],
  ["Keluhan nyeri dada", ["cp_0.0", "cp_1.0", "cp_3.0", "cp_2.0"]],
  ["EKG istirahat", ["restecg_0.0", "restecg_2.0", "restecg_1.0"]],
  ["Demografi", ["sex", "age"]],
  ["Tanda vital dan lab", ["trestbps", "chol", "fbs"]],
];
