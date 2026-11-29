import { useEffect } from "react";
import { arc } from "d3-shape";
import { motion, useSpring, useTransform } from "motion/react";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { LABEL } from "../lib/klinis.js";
import { KODE_ZONA } from "../lib/model.js";
import Angka from "./Angka.jsx";
import Bab from "./Bab.jsx";

const R = data.rentang_fitur;

function Segmen({ id, label, nilai, opsi, onChange }) {
  return (
    <div className="isian">
      <span className="isian-label" id={`${id}-label`}>{label}</span>
      <div className="segmen" role="radiogroup" aria-labelledby={`${id}-label`}>
        {opsi.map(([v, teks]) => (
          <button key={String(v)} type="button" role="radio" aria-checked={nilai === v} onClick={() => onChange(v)}>
            {nilai === v && <motion.span layoutId={`${id}-aktif`} className="segmen-latar" transition={{ type: "spring", stiffness: 500, damping: 38 }} />}
            <span className="segmen-teks">{teks}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

function Geser({ id, label, nilai, min, max, langkah = 1, satuan, onChange }) {
  return (
    <div className="isian">
      <label className="isian-label" htmlFor={id}>{label}</label>
      <div className="geser">
        <input id={id} type="range" min={min} max={max} step={langkah} value={nilai} onChange={(e) => onChange(Number(e.target.value))} />
        <output htmlFor={id} className="geser-nilai">{langkah < 1 ? angka(nilai, 1) : nilai}<small>{satuan}</small></output>
      </div>
    </div>
  );
}

// Dial setengah lingkaran dengan jarum berpegas
function Dial({ probabilitas, zona }) {
  const r = 92;
  const sudut = (p) => -Math.PI / 2 + p * Math.PI;
  const busur = (a, b) => arc().innerRadius(r - 16).outerRadius(r).startAngle(sudut(a)).endAngle(sudut(b))();
  const pegas = useSpring(sudut(probabilitas), { stiffness: 140, damping: 16 });
  useEffect(() => { pegas.set(sudut(probabilitas)); }, [probabilitas, pegas]);
  const x2 = useTransform(pegas, (a) => Math.sin(a) * (r - 24));
  const y2 = useTransform(pegas, (a) => -Math.cos(a) * (r - 24));
  return (
    <svg className="dial" viewBox="-118 -118 236 138" role="img" aria-label={`Probabilitas sakit ${angka(probabilitas)}, ${zona}`}>
      <path className="busur zona-rendah" d={busur(0, data.batas_skrining)} />
      <path className="busur zona-sedang" d={busur(data.batas_skrining, 0.5)} />
      <path className="busur zona-tinggi" d={busur(0.5, 1)} />
      {[0, data.batas_skrining, 0.5, 1].map((p) => (
        <text key={p} className="sumbu-teks" x={Math.sin(sudut(p)) * (r + 10)} y={-Math.cos(sudut(p)) * (r + 10) + 3}
          textAnchor={p < 0.4 ? "end" : p > 0.6 ? "start" : "middle"}>{angka(p, p === 0 || p === 1 ? 0 : 1)}</text>
      ))}
      <motion.line className="jarum" x1={0} y1={0} x2={x2} y2={y2} />
      <circle className="poros" r="5" />
    </svg>
  );
}

export default function BagianSimulator({ pasien, setPasien, hasil }) {
  const d = pasien.data;
  const ubah = (k, v) => setPasien({ label: "Pasien simulasi", data: { ...d, [k]: v }, dariLabel: pasien.dariLabel ?? pasien.label });
  const kontribusi = [...hasil.kontribusi].sort((a, b) => Math.abs(b.nilai) - Math.abs(a.nilai)).slice(0, 6);
  const maks = Math.max(...kontribusi.map((k) => Math.abs(k.nilai)), 0.01);

  return (
    <Bab
      id="simulator"
      label="Simulasi"
      judul="Simulasi skrining pasien"
      catatan={
        <>
          <p>
            Ubah hasil pemeriksaan untuk melihat perubahan probabilitas. Perhitungannya memakai koefisien Logistic Regression yang sama dengan
            notebook.
          </p>
          <p>
            Pasien yang ditampilkan: <strong>{pasien.label}</strong>
            {pasien.dariLabel && pasien.dariLabel !== pasien.label ? ` (diubah dari ${pasien.dariLabel})` : ""}.
          </p>
        </>
      }
    >
      <div className="simulator">
        <aside className={`hasil zona-${KODE_ZONA[hasil.zona]}`} aria-live="polite">
          <div className="hasil-atas">
            <Dial probabilitas={hasil.probabilitas} zona={hasil.zona} />
            <div className="hasil-angka">
              <span className="hasil-prob"><Angka nilai={hasil.probabilitas} format={(v) => angka(v)} durasi={0.4} /></span>
              <motion.span key={hasil.zona} className="pil-zona" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                transition={{ type: "spring", stiffness: 400, damping: 20 }}>
                {hasil.zona}
              </motion.span>
              <span className="hasil-aksi">{hasil.tindakLanjut}</span>
            </div>
          </div>
          <div>
            <p className="label-kecil">Pengaruh terbesar pada skor pasien</p>
            <ul className="kontribusi">
              {kontribusi.map((k) => (
                <motion.li key={k.fitur} layout transition={{ type: "spring", stiffness: 400, damping: 34 }}>
                  <span className="kontribusi-label">{k.label}</span>
                  <span className="kontribusi-batang">
                    <motion.span
                      className={`kontribusi-isi ${k.nilai >= 0 ? "naik" : "turun"}`}
                      animate={{ width: `${(Math.abs(k.nilai) / maks) * 100}%` }}
                      transition={{ type: "spring", stiffness: 200, damping: 26 }}
                    />
                  </span>
                  <span className="kontribusi-nilai">{k.nilai >= 0 ? "+" : "−"}{angka(Math.abs(k.nilai))}</span>
                </motion.li>
              ))}
            </ul>
            <p className="catatan-kecil">Merah menaikkan risiko, biru menurunkan risiko.</p>
          </div>
          {(d.ca === null || d.thal === null) && (
            <p className="catatan-kecil">Pemeriksaan yang belum dilakukan diisi nilai yang paling sering muncul di data latih.</p>
          )}
        </aside>
        <form className="lembar" onSubmit={(e) => e.preventDefault()} aria-label="Hasil pemeriksaan pasien">
          <Geser id="usia" label="Usia" nilai={d.age} min={R.age[0]} max={R.age[1]} satuan="tahun" onChange={(v) => ubah("age", v)} />
          <Segmen id="sex" label="Jenis kelamin" nilai={d.sex} opsi={[[1, "Laki-laki"], [0, "Perempuan"]]} onChange={(v) => ubah("sex", v)} />
          <Segmen id="cp" label="Tipe nyeri dada" nilai={d.cp} opsi={[0, 1, 2, 3].map((k) => [k, LABEL.cp[k]])} onChange={(v) => ubah("cp", v)} />
          <Segmen id="exang" label="Angina saat olahraga" nilai={d.exang} opsi={[[0, "Tidak"], [1, "Ya"]]} onChange={(v) => ubah("exang", v)} />
          <Geser id="td" label="Tekanan darah istirahat" nilai={d.trestbps} min={R.trestbps[0]} max={R.trestbps[1]} satuan="mm Hg" onChange={(v) => ubah("trestbps", v)} />
          <Geser id="kol" label="Kolesterol" nilai={d.chol} min={R.chol[0]} max={R.chol[1]} satuan="mg/dl" onChange={(v) => ubah("chol", v)} />
          <Segmen id="fbs" label="Gula darah puasa" nilai={d.fbs} opsi={[[0, "≤ 120 mg/dl"], [1, "> 120 mg/dl"]]} onChange={(v) => ubah("fbs", v)} />
          <Segmen id="restecg" label="EKG istirahat" nilai={d.restecg} opsi={[1, 0, 2].map((k) => [k, LABEL.restecg[k]])} onChange={(v) => ubah("restecg", v)} />
          <Geser id="hr" label="Detak jantung maksimum" nilai={d.thalach} min={R.thalach[0]} max={R.thalach[1]} satuan="bpm" onChange={(v) => ubah("thalach", v)} />
          <Geser id="st" label="Depresi ST (oldpeak)" nilai={d.oldpeak} min={0} max={R.oldpeak[1]} langkah={0.1} satuan="mm" onChange={(v) => ubah("oldpeak", v)} />
          <Segmen id="slope" label="Kemiringan segmen ST" nilai={d.slope} opsi={[2, 1, 0].map((k) => [k, LABEL.slope[k]])} onChange={(v) => ubah("slope", v)} />
          <Segmen id="ca" label="Pembuluh menyempit (ca)" nilai={d.ca} opsi={[[0, "0"], [1, "1"], [2, "2"], [3, "3"], [null, "Belum diperiksa"]]} onChange={(v) => ubah("ca", v)} />
          <Segmen id="thal" label="Tes thalium" nilai={d.thal} opsi={[[2, "Normal"], [1, "Fixed defect"], [3, "Reversible defect"], [null, "Belum diperiksa"]]} onChange={(v) => ubah("thal", v)} />
        </form>
      </div>
    </Bab>
  );
}
