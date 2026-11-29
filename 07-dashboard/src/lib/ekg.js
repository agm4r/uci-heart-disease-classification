// Gelombang EKG sintetis (sadapan II) saat puncak uji latih.
// Ini ilustrasi, bukan rekaman pasien: detak mengikuti thalach, depresi ST mengikuti oldpeak (mm),
// dan bentuk segmen ST mengikuti slope (0 downsloping, 1 flat, 2 upsloping).
// Konvensi kertas EKG: 25 mm/detik, 10 mm/mV, jadi 1 mm vertikal = 0,1 mV.

const gauss = (t, pusat, lebar, tinggi) => tinggi * Math.exp(-((t - pusat) ** 2) / (2 * lebar ** 2));
const mulus = (a, b, t) => {
  const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};

// Tegangan (mV) pada detik ke-t
export function tegangan(t, hr, stMm, slope) {
  const rr = 60 / Math.max(40, Math.min(210, hr || 70));
  const u = ((t % rr) + rr) % rr;
  const j = 0.18; // titik J (akhir QRS)
  const pusatT = j + 0.15 * Math.sqrt(rr);
  const lebarT = 0.032 * Math.sqrt(rr);

  let v = 0;
  v += gauss(u, 0.07, 0.018, 0.12); // gelombang P
  v += gauss(u, 0.133, 0.006, -0.12); // Q
  v += gauss(u, 0.15, 0.0075, 1.25); // R
  v += gauss(u, 0.166, 0.007, -0.32); // S

  // Segmen ST: titik J tertekan sebesar oldpeak, bentuknya mengikuti slope
  const depresi = -(Math.max(0, stMm || 0) * 0.1);
  const posisi = mulus(j, j + 0.09, u);
  let bentuk;
  if (slope === 2) bentuk = depresi * (1 - 0.75 * posisi); // upsloping: naik kembali
  else if (slope === 0) bentuk = depresi * (0.55 + 0.6 * posisi); // downsloping: makin turun
  else bentuk = depresi; // flat
  const jendela = mulus(j - 0.014, j + 0.004, u) * (1 - mulus(j + 0.06, pusatT + 0.06, u));
  v += bentuk * jendela;

  // Gelombang T, mengecil bila depresi ST dalam
  v += gauss(u, pusatT, lebarT, 0.3 - Math.min(0.2, Math.abs(depresi) * 0.6));
  return v;
}
