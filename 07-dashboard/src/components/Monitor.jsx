import data, { MODEL_TERPILIH } from "../data.js";
import { angka } from "../lib/format.js";
import { CONTOH, LABEL } from "../lib/klinis.js";
import { KODE_ZONA } from "../lib/model.js";
import EkgStrip from "./EkgStrip.jsx";

function Bacaan({ kode, nilai, satuan, catatan, kelas = "" }) {
  return (
    <div className={`bacaan ${kelas}`}>
      <span className="bacaan-kode">{kode}</span>
      <span className="bacaan-nilai">{nilai}</span>
      <span className="bacaan-satuan">{satuan}</span>
      {catatan && <span className="bacaan-catatan">{catatan}</span>}
    </div>
  );
}

// Bagian atas: ringkasan hasil skrining, lalu panel pasien yang sedang dipilih
export default function Monitor({ pasien, hasil, onPilih }) {
  const d = pasien.data;
  const sakit = data.pasien_uji.filter((p) => p.diagnosis === 1);
  const tertangkap = sakit.filter((p) => p.probabilitas >= data.batas_skrining).length;
  const dirujuk = data.pasien_uji.filter((p) => p.probabilitas >= data.batas_skrining).length;
  const prediksiMaks = 220 - Number(d.age);
  const pasienUjiBerikut = () => {
    const daftar = data.pasien_uji;
    const posisi = daftar.findIndex((p) => p.id === pasien.id);
    const p = daftar[(posisi + 1) % daftar.length];
    onPilih({ label: `Pasien uji #${p.id}`, data: p.data, id: p.id, diagnosis: p.diagnosis });
  };

  return (
    <header className="hero" id="ringkasan">
      <div className="hero-teks">
        <p className="label-kecil">Kelompok 6 · Studi Kasus 4 Machine Learning</p>
        <h1>Dashboard Skrining Penyakit Jantung</h1>
        <p className="hero-sub">
          Model {MODEL_TERPILIH.nama} dengan batas probabilitas {angka(data.batas_skrining)}. Pada {data.ringkasan.jumlah_uji} pasien data uji,
          model mendeteksi {tertangkap} dari {sakit.length} pasien yang sakit jantung dan merujuk {dirujuk} pasien untuk pemeriksaan lanjutan.
        </p>
        <dl className="hero-fakta">
          <div><dt>Recall</dt><dd>{angka(tertangkap / sakit.length)}</dd></div>
          <div><dt>ROC-AUC</dt><dd>{angka(MODEL_TERPILIH.uji.roc_auc, 3)}</dd></div>
          <div><dt>Pasien sakit terlewat</dt><dd>{sakit.length - tertangkap}</dd></div>
          <div><dt>Jumlah data</dt><dd>{data.ringkasan.jumlah_pasien} pasien</dd></div>
        </dl>
      </div>

      <div className="monitor" aria-label="Pasien yang ditampilkan">
        <div className="monitor-kepala">
          <div>
            <span className="monitor-label">Pasien yang ditampilkan</span>
            <strong className="monitor-nama">{pasien.label}</strong>
            <span className="monitor-ket">
              {pasien.keterangan ??
                (pasien.diagnosis !== undefined
                  ? `Diagnosis sebenarnya: ${pasien.diagnosis ? "sakit jantung" : "sehat"}`
                  : "Data diubah lewat simulator")}
            </span>
          </div>
          <div className="pilihan" role="group" aria-label="Pilih pasien">
            {Object.entries(CONTOH).map(([nama, c]) => (
              <button key={nama} type="button" aria-pressed={pasien.label === nama}
                onClick={() => onPilih({ label: nama, data: c.data, keterangan: c.keterangan })}>
                {nama}
              </button>
            ))}
            <button type="button" onClick={pasienUjiBerikut}>Pasien uji berikutnya</button>
          </div>
        </div>
        <div className="monitor-badan">
          <div className="monitor-strip">
            <EkgStrip hr={Number(d.thalach)} st={Number(d.oldpeak)} slope={Number(d.slope)} />
            <p className="strip-catatan">
              Gambar EKG ini dibuat dari nilai thalach, oldpeak, dan slope pasien sebagai ilustrasi, bukan hasil rekaman EKG asli.
            </p>
          </div>
          <div className="bacaan-grid">
            <Bacaan kode="HR maks" nilai={Math.round(d.thalach)} satuan="bpm" catatan={`${Math.round((d.thalach / prediksiMaks) * 100)}% dari 220 − usia`} />
            <Bacaan kode="Depresi ST" nilai={angka(Number(d.oldpeak), 1)} satuan="mm" catatan={LABEL.slope[d.slope] ?? "–"} />
            <Bacaan kode="Tekanan darah" nilai={Math.round(d.trestbps)} satuan="mm Hg" catatan="saat istirahat" />
            <Bacaan kode="Kolesterol" nilai={Math.round(d.chol)} satuan="mg/dl" catatan={d.chol >= 240 ? "tinggi" : d.chol >= 200 ? "batas atas" : "normal"} />
            <Bacaan
              kode="Probabilitas sakit"
              nilai={angka(hasil.probabilitas)}
              satuan=""
              catatan={`${hasil.zona} · ${hasil.tindakLanjut.toLowerCase()}`}
              kelas={`bacaan-risiko zona-${KODE_ZONA[hasil.zona]}`}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
