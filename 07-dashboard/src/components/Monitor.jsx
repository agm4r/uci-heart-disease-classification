import { AnimatePresence, motion } from "motion/react";
import data, { MODEL_TERPILIH } from "../data.js";
import { angka } from "../lib/format.js";
import { CONTOH, LABEL } from "../lib/klinis.js";
import { KODE_ZONA } from "../lib/model.js";
import Angka from "./Angka.jsx";
import EkgStrip from "./EkgStrip.jsx";

function Bacaan({ kode, nilai, format, satuan, catatan, kelas = "" }) {
  return (
    <div className={`bacaan ${kelas}`}>
      <span className="bacaan-kode">{kode}</span>
      <span className="bacaan-nilai"><Angka nilai={nilai} format={format} /></span>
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
  const pasienUjiBerikut = () => {
    const daftar = data.pasien_uji;
    const posisi = daftar.findIndex((p) => p.id === pasien.id);
    const p = daftar[(posisi + 1) % daftar.length];
    onPilih({ label: `Pasien uji #${p.id}`, data: p.data, id: p.id, diagnosis: p.diagnosis });
  };
  const fakta = [
    ["Recall", tertangkap / sakit.length, (v) => angka(v)],
    ["ROC-AUC", MODEL_TERPILIH.uji.roc_auc, (v) => angka(v, 3)],
    ["Pasien sakit terlewat", sakit.length - tertangkap, (v) => Math.round(v)],
    ["Dirujuk", dirujuk, (v) => `${Math.round(v)} dari ${data.ringkasan.jumlah_uji}`],
  ];

  return (
    <header className="hero" id="ringkasan">
      <motion.div className="hero-teks" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="label-kecil">Kelompok 6 · Studi Kasus 4 Machine Learning</p>
        <h1>Dashboard Skrining Penyakit Jantung</h1>
        <p className="hero-sub">
          {MODEL_TERPILIH.nama} dengan batas probabilitas {angka(data.batas_skrining)}, diuji pada {data.ringkasan.jumlah_uji} pasien yang tidak
          dipakai saat melatih model.
        </p>
        <dl className="hero-fakta">
          {fakta.map(([label, nilai, format]) => (
            <div key={label}><dt>{label}</dt><dd><Angka nilai={nilai} format={format} durasi={1.1} /></dd></div>
          ))}
        </dl>
      </motion.div>

      <motion.div className="monitor" aria-label="Pasien yang ditampilkan"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.55, delay: 0.12 }}>
        <div className="monitor-kepala">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={pasien.label} className="monitor-identitas"
              initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.2 }}>
              <strong className="monitor-nama">{pasien.label}</strong>
              <span className="monitor-ket">
                {pasien.keterangan ??
                  (pasien.diagnosis !== undefined
                    ? `Diagnosis sebenarnya: ${pasien.diagnosis ? "sakit jantung" : "sehat"}`
                    : "Data diubah lewat simulator")}
              </span>
            </motion.div>
          </AnimatePresence>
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
            <p className="strip-catatan">Ilustrasi EKG dari nilai thalach, oldpeak, dan slope pasien, bukan rekaman asli.</p>
          </div>
          <div className="bacaan-grid">
            <Bacaan kode="HR maks" nilai={Number(d.thalach)} satuan="bpm" />
            <Bacaan kode="Depresi ST" nilai={Number(d.oldpeak)} format={(v) => angka(v, 1)} satuan="mm" catatan={LABEL.slope[d.slope]} />
            <Bacaan kode="Tekanan darah" nilai={Number(d.trestbps)} satuan="mm Hg" />
            <Bacaan kode="Kolesterol" nilai={Number(d.chol)} satuan="mg/dl" />
            <Bacaan kode="Probabilitas sakit" nilai={hasil.probabilitas} format={(v) => angka(v)} satuan=""
              catatan={hasil.zona} kelas={`bacaan-risiko zona-${KODE_ZONA[hasil.zona]}`} />
          </div>
        </div>
      </motion.div>
    </header>
  );
}
