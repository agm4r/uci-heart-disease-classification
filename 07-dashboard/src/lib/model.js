// Logistic Regression terpilih, dihitung ulang di browser dari parameter yang diekspor notebook.
// Logikanya sama dengan fungsi probabilitas_dari_ekspor di notebook bagian 5.11, dan
// `npm run cek` memastikan hasilnya identik untuk seluruh pasien data uji.
import data from "../data.js";

const P = data.pipeline_lr;
const KOEF = Object.fromEntries(P.fitur.map((f, i) => [f, P.koefisien[i]]));
const ARTI = Object.fromEntries(data.koefisien.map((k) => [k.fitur, k.arti]));

const ARAH_NUMERIK = {
  age: ["Usia lebih tua", "Usia lebih muda"],
  trestbps: ["Tekanan darah tinggi", "Tekanan darah rendah"],
  chol: ["Kolesterol tinggi", "Kolesterol rendah"],
  thalach: ["Detak jantung maksimum tinggi", "Detak jantung maksimum rendah"],
  oldpeak: ["Depresi ST besar", "Depresi ST kecil"],
};
const BATAS_KONTRIBUSI = 0.05; // sama dengan notebook

export const ZONA = ["Risiko rendah", "Risiko sedang", "Risiko tinggi"];
export const KODE_ZONA = { "Risiko rendah": "rendah", "Risiko sedang": "sedang", "Risiko tinggi": "tinggi" };
export const TINDAK_LANJUT = {
  "Risiko tinggi": "Rujuk prioritas ke spesialis jantung",
  "Risiko sedang": "Jadwalkan pemeriksaan lanjutan non-invasif",
  "Risiko rendah": "Edukasi faktor risiko dan kontrol rutin",
};
export const INTERCEPT = P.intercept;

const kosong = (x) => x === null || x === undefined || x === "" || Number.isNaN(x);
export const sigmoid = (z) => 1 / (1 + Math.exp(-z));
export const logit = (p) => Math.log(p / (1 - p));

// Ubah 13 kolom data pasien menjadi 22 fitur hasil preprocessing
export function transformasi(pasien) {
  const hasil = {};
  P.numerik.kolom.forEach((k, i) => {
    hasil[k] = (Number(pasien[k]) - P.numerik.mean[i]) / P.numerik.scale[i];
  });
  P.nominal.kolom.forEach((k, i) => {
    const isi = kosong(pasien[k]) ? P.nominal.modus[i] : Number(pasien[k]);
    P.nominal.kategori[i].forEach((kat) => {
      hasil[`${k}_${kat.toFixed(1)}`] = isi === kat ? 1 : 0;
    });
  });
  P.ordinal.kolom.forEach((k, i) => {
    hasil[k] = kosong(pasien[k]) ? P.ordinal.modus[i] : Number(pasien[k]);
  });
  P.biner.forEach((k) => {
    hasil[k] = Number(pasien[k]);
  });
  return hasil;
}

export function zonaRisiko(prob, batas = data.batas_skrining) {
  if (prob >= 0.5) return "Risiko tinggi";
  if (prob >= batas) return "Risiko sedang";
  return "Risiko rendah";
}

function labelFaktor(fitur, nilaiTerstandar) {
  if (ARAH_NUMERIK[fitur]) return ARAH_NUMERIK[fitur][nilaiTerstandar > 0 ? 0 : 1];
  return ARTI[fitur] ?? fitur;
}

// Probabilitas, zona, skor log-odds, dan kontribusi setiap fitur untuk satu pasien
export function skrining(pasien) {
  const x = transformasi(pasien);
  const kontribusi = P.fitur.map((f) => ({ fitur: f, label: labelFaktor(f, x[f]), nilai: KOEF[f] * x[f] }));
  const skor = P.intercept + kontribusi.reduce((jumlah, k) => jumlah + k.nilai, 0);
  const probabilitas = sigmoid(skor);
  const zona = zonaRisiko(probabilitas);
  const pemberat = kontribusi
    .filter((k) => k.nilai > BATAS_KONTRIBUSI)
    .sort((a, b) => b.nilai - a.nilai)
    .slice(0, 3);
  return { probabilitas, skor, zona, tindakLanjut: TINDAK_LANJUT[zona], kontribusi, pemberat };
}
