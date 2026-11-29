import { useMemo, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import { motion } from "motion/react";
import data from "../data.js";
import { angka, persen } from "../lib/format.js";
import { useLebar } from "../lib/hooks.js";
import { zonaRisiko } from "../lib/model.js";
import Angka from "./Angka.jsx";
import Bab, { Tooltip } from "./Bab.jsx";
import { hitungCm } from "./BagianModel.jsx";
import { kelasTitik } from "./IkonPasien.jsx";

const R = 6.4;

// Beeswarm: geser titik menjauhi sumbu sampai tidak bertabrakan (sakit ke atas, sehat ke bawah)
function susunKawanan(pasien, x) {
  const hasil = [];
  const terpasang = { 1: [], 0: [] };
  for (const p of [...pasien].sort((a, b) => a.probabilitas - b.probabilitas)) {
    const cx = x(p.probabilitas);
    let dy = R + 3;
    const dekat = terpasang[p.diagnosis].filter((q) => Math.abs(q.cx - cx) < 2 * R + 1);
    while (dekat.some((q) => (q.cx - cx) ** 2 + (q.dy - dy) ** 2 < (2 * R + 1) ** 2)) dy += 1;
    const titik = { ...p, cx, dy, cy: (p.diagnosis === 1 ? -1 : 1) * dy };
    terpasang[p.diagnosis].push(titik);
    hasil.push(titik);
  }
  return hasil;
}

function Kawanan({ batas, setBatas, pasienId, onPilih }) {
  const [wadah, lebar] = useLebar(900);
  const [sorot, setSorot] = useState(null);
  const seret = useRef(false);
  const m = { kiri: lebar < 600 ? 52 : 70, kanan: 18 };
  const x = scaleLinear().domain([0, 1]).range([m.kiri, lebar - m.kanan]);
  const titik = useMemo(() => susunKawanan(data.pasien_uji, x), [lebar, m.kiri]); // eslint-disable-line react-hooks/exhaustive-deps
  const atas = Math.max(...titik.filter((t) => t.diagnosis === 1).map((t) => t.dy)) + R + 34;
  const bawah = Math.max(...titik.filter((t) => t.diagnosis === 0).map((t) => t.dy)) + R + 40;
  const tinggi = atas + bawah;
  const sumbu = atas;

  const keBatas = (e) => {
    const kotak = e.currentTarget.getBoundingClientRect();
    setBatas(Math.min(0.95, Math.max(0.05, Math.round(x.invert(e.clientX - kotak.left) * 100) / 100)));
  };
  const zona = [
    ["rendah", 0, data.batas_skrining, "Risiko rendah"],
    ["sedang", data.batas_skrining, 0.5, "Risiko sedang"],
    ["tinggi", 0.5, 1, "Risiko tinggi"],
  ];

  return (
    <div className="kawanan" ref={wadah}>
      <svg
        width={lebar}
        height={tinggi}
        className="kawanan-svg"
        role="img"
        aria-label="Sebaran probabilitas 61 pasien data uji, pasien sakit di atas garis dan pasien sehat di bawah"
        onPointerDown={(e) => {
          if (e.target.dataset.pasien) return;
          seret.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          keBatas(e);
        }}
        onPointerMove={(e) => seret.current && keBatas(e)}
        onPointerUp={() => { seret.current = false; }}
      >
        {zona.map(([kode, a, b, nama]) => (
          <g key={kode}>
            <rect className={`pita zona-${kode}`} x={x(a)} y={0} width={x(b) - x(a)} height={tinggi - 22} />
            <text className={`pita-label zona-${kode}`} x={x(a) + 8} y={16}>{nama}</text>
          </g>
        ))}
        <line className="sumbu-garis" x1={x(0)} x2={x(1)} y1={sumbu} y2={sumbu} />
        {[0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => (
          <text key={t} className="sumbu-teks" x={x(t)} y={tinggi - 6} textAnchor="middle">{angka(t, 1)}</text>
        ))}
        <text className="sisi-label sakit" x={m.kiri - 8} y={sumbu - 8} textAnchor="end">sakit ▲</text>
        <text className="sisi-label sehat" x={m.kiri - 8} y={sumbu + 18} textAnchor="end">sehat ▼</text>
        {titik.map((t, i) => {
          const dirujuk = t.probabilitas >= batas;
          return (
            <g key={t.id} transform={`translate(${t.cx} ${sumbu + t.cy})`} className="titik-interaktif"
              onPointerEnter={() => setSorot({ t, x: t.cx, y: sumbu + t.cy, lebar })} onPointerLeave={() => setSorot(null)}
              onClick={() => onPilih(t)}>
              <motion.circle
                className={kelasTitik(t.diagnosis === 1, dirujuk)}
                initial={{ scale: 0.4 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                animate={{ r: dirujuk ? R : R - 0.9 }}
                transition={{ type: "spring", stiffness: 300, damping: 20, delay: i * 0.008 }}
              />
              {t.id === pasienId && (
                <motion.circle className="cincin-pilih" initial={{ r: R + 12, opacity: 0 }} animate={{ r: R + 4, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 260, damping: 16 }} />
              )}
              <circle data-pasien={t.id} r={R + 3} fill="transparent" />
            </g>
          );
        })}
        <motion.g className="garis-batas" animate={{ x: x(batas) }} initial={false} transition={{ type: "spring", stiffness: 500, damping: 40 }}>
          <line y1={22} y2={tinggi - 22} />
          <rect x={-30} y={tinggi - 58} width={60} height={22} rx={11} />
          <text y={tinggi - 43} textAnchor="middle">{angka(batas)}</text>
        </motion.g>
      </svg>
      <Tooltip posisi={sorot}>
        {sorot && (
          <>
            <strong>Pasien uji #{sorot.t.id}</strong>
            <span>{sorot.t.diagnosis ? "Sakit jantung" : "Sehat"} · probabilitas {angka(sorot.t.probabilitas)}</span>
            <span>{zonaRisiko(sorot.t.probabilitas)}</span>
            <span className="tooltip-kecil">Klik untuk membuka di simulator</span>
          </>
        )}
      </Tooltip>
    </div>
  );
}

export default function BagianBatas({ batas, setBatas, pasienId, onPilih }) {
  const cm = hitungCm(batas);
  const recall = cm.TP / (cm.TP + cm.FN);
  const presisi = cm.TP + cm.FP ? cm.TP / (cm.TP + cm.FP) : 0;
  const resmi = Math.abs(batas - data.batas_skrining) < 1e-9;
  return (
    <Bab
      id="batas"
      label="Batas rujukan"
      judul="Pengaruh batas probabilitas"
      catatan={
        <>
          <p>
            Setiap titik adalah pasien data uji, diurutkan menurut probabilitas sakit. Pasien di kanan garis dirujuk. Seret garis untuk mencoba
            batas lain.
          </p>
          <p>
            Batas {angka(data.batas_skrining)} dipilih dari data latih sebagai batas tertinggi dengan recall minimal {angka(data.target_recall)}.
          </p>
          <button type="button" className="tombol-teks" disabled={resmi} onClick={() => setBatas(data.batas_skrining)}>
            {resmi ? `Batas ${angka(data.batas_skrining)} sedang dipakai` : `Kembali ke ${angka(data.batas_skrining)}`}
          </button>
        </>
      }
    >
      <Kawanan batas={batas} setBatas={setBatas} pasienId={pasienId} onPilih={onPilih} />
      <label className="sr-only" htmlFor="batas-slider">Batas rujukan</label>
      <input id="batas-slider" className="slider-batas" type="range" min="0.05" max="0.95" step="0.01" value={batas}
        onChange={(e) => setBatas(Number(e.target.value))} />
      <dl className="angka-batas">
        <div><dt>Recall</dt><dd><Angka nilai={recall} format={(v) => angka(v)} durasi={0.35} /></dd></div>
        <div><dt>Presisi</dt><dd><Angka nilai={presisi} format={(v) => angka(v)} durasi={0.35} /></dd></div>
        <div className="bahaya"><dt>Pasien sakit terlewat</dt><dd><Angka nilai={cm.FN} durasi={0.35} /></dd></div>
        <div><dt>Pasien dirujuk</dt><dd><Angka nilai={(cm.TP + cm.FP) / 61} format={(v) => persen(v)} durasi={0.35} /></dd></div>
      </dl>
    </Bab>
  );
}
