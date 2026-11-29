import data from "../data.js";
import { angka } from "../lib/format.js";
import { skrining } from "../lib/model.js";
import { useTema } from "../lib/tema.js";
import Kartu from "./Kartu.jsx";

export const CONTOH = {
  "Pasien A": { age: 62, sex: 1, cp: 0, trestbps: 140, chol: 268, fbs: 0, restecg: 0, thalach: 128, exang: 1, oldpeak: 2.2, slope: 1, ca: 2, thal: 3 },
  "Pasien B": { age: 45, sex: 0, cp: 2, trestbps: 125, chol: 230, fbs: 0, restecg: 1, thalach: 165, exang: 0, oldpeak: 0.4, slope: 2, ca: null, thal: 2 },
};

const KOSONG = "";
const PILIHAN = {
  sex: [[1, "Laki-laki"], [0, "Perempuan"]],
  cp: [[0, "Asymptomatic"], [1, "Atypical angina"], [2, "Non-anginal pain"], [3, "Typical angina"]],
  fbs: [[0, "Tidak (≤ 120 mg/dl)"], [1, "Ya (> 120 mg/dl)"]],
  restecg: [[1, "Normal"], [0, "Kemungkinan hipertrofi LV"], [2, "Kelainan gelombang ST-T"]],
  exang: [[0, "Tidak"], [1, "Ya"]],
  slope: [[2, "Upsloping"], [1, "Flat"], [0, "Downsloping"]],
  ca: [[0, "0"], [1, "1"], [2, "2"], [3, "3"], [KOSONG, "Belum diperiksa"]],
  thal: [[2, "Normal"], [1, "Fixed defect"], [3, "Reversible defect"], [KOSONG, "Belum diperiksa"]],
};
const ANGKA = {
  age: ["Usia (tahun)", 1],
  trestbps: ["Tekanan darah istirahat (mm Hg)", 1],
  chol: ["Kolesterol (mg/dl)", 1],
  thalach: ["Detak jantung maksimum", 1],
  oldpeak: ["Depresi ST / oldpeak (mm)", 0.1],
};
const LABEL = {
  sex: "Jenis kelamin", cp: "Tipe nyeri dada", fbs: "Gula darah puasa", restecg: "EKG istirahat",
  exang: "Angina saat olahraga", slope: "Kemiringan segmen ST", ca: "Pembuluh menyempit (fluoroskopi)", thal: "Tes thalium",
};
const URUTAN = ["age", "sex", "cp", "trestbps", "chol", "fbs", "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal"];

export default function Simulator({ nilai, setNilai }) {
  const tema = useTema();
  const hasil = skrining(nilai);
  const ubah = (kolom, isi) => setNilai({ ...nilai, [kolom]: isi === KOSONG ? null : Number(isi) });
  const kontribusiUtama = [...hasil.kontribusi].sort((a, b) => Math.abs(b.nilai) - Math.abs(a.nilai)).slice(0, 8);
  const maks = Math.max(...kontribusiUtama.map((k) => Math.abs(k.nilai)), 0.01);

  return (
    <Kartu
      judul="Simulator skrining pasien"
      keterangan="Isi hasil pemeriksaan pasien. Probabilitas dihitung langsung dari parameter Logistic Regression yang sama dengan notebook."
      aksi={
        <div className="pilihan">
          {Object.keys(CONTOH).map((k) => (
            <button key={k} type="button" onClick={() => setNilai(CONTOH[k])}>{k}</button>
          ))}
        </div>
      }
      className="lebar"
    >
      <div className="simulator">
        <form className="formulir" onSubmit={(e) => e.preventDefault()}>
          {URUTAN.map((k) => (
            <label key={k} className="isian">
              <span>{ANGKA[k]?.[0] ?? LABEL[k]}</span>
              {ANGKA[k] ? (
                <input type="number" step={ANGKA[k][1]} min={data.rentang_fitur[k][0]} max={data.rentang_fitur[k][1]}
                  value={nilai[k] ?? ""} onChange={(e) => ubah(k, e.target.value)} />
              ) : (
                <select value={nilai[k] ?? KOSONG} onChange={(e) => ubah(k, e.target.value)}>
                  {PILIHAN[k].map(([v, l]) => <option key={l} value={v}>{l}</option>)}
                </select>
              )}
            </label>
          ))}
        </form>
        <div className="hasil" aria-live="polite">
          <div className="hasil-angka" style={{ color: tema.zona[hasil.zona] }}>{angka(hasil.probabilitas)}</div>
          <div className="hasil-label">probabilitas sakit jantung</div>
          <div className="lencana-zona besar" style={{ background: tema.zona[hasil.zona] }}>{hasil.zona}</div>
          <p className="hasil-aksi">{hasil.tindakLanjut}</p>
          <h3 className="sub-judul">Faktor pemberat utama</h3>
          <p>{hasil.pemberat.length ? hasil.pemberat.map((p) => p.label).join(", ") : "Tidak ada faktor pemberat yang menonjol"}</p>
          {(nilai.ca === null || nilai.thal === null) && (
            <p className="catatan">Nilai yang belum diperiksa diisi modus data latih (ca = 0, thal = normal). Ini asumsi, bukan hasil pemeriksaan.</p>
          )}
          <h3 className="sub-judul">Kontribusi terbesar ke skor</h3>
          <ul className="kontribusi">
            {kontribusiUtama.map((k) => (
              <li key={k.fitur}>
                <span className="kontribusi-label">{k.label}</span>
                <span className="kontribusi-batang">
                  <span className="kontribusi-tengah" />
                  <span
                    className="kontribusi-isi"
                    style={{
                      width: `${(Math.abs(k.nilai) / maks) * 50}%`,
                      left: k.nilai >= 0 ? "50%" : `${50 - (Math.abs(k.nilai) / maks) * 50}%`,
                      background: k.nilai >= 0 ? tema.sakit : tema.sehat,
                    }}
                  />
                </span>
                <span className="kontribusi-nilai">{k.nilai >= 0 ? "+" : "−"}{angka(Math.abs(k.nilai))}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Kartu>
  );
}
