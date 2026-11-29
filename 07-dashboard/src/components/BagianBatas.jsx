import { useMemo, useRef, useState } from "react";
import { scaleLinear } from "d3-scale";
import { line } from "d3-shape";
import data from "../data.js";
import { angka, persen } from "../lib/format.js";
import { useLebar } from "../lib/hooks.js";
import { zonaRisiko } from "../lib/model.js";
import Bab, { Tooltip } from "./Bab.jsx";
import { hitungCm } from "./BagianModel.jsx";
import { TitikPasien } from "./IkonPasien.jsx";

const R = 6.4;

// Beeswarm: geser titik menjauhi sumbu sampai tidak bertabrakan (sakit ke atas, sehat ke bawah)
function susunKawanan(pasien, x) {
  const hasil = [];
  const terpasang = { 1: [], 0: [] };
  const urut = [...pasien].sort((a, b) => a.probabilitas - b.probabilitas);
  for (const p of urut) {
    const cx = x(p.probabilitas);
    const arah = p.diagnosis === 1 ? -1 : 1;
    let dy = R + 3;
    const dekat = terpasang[p.diagnosis].filter((q) => Math.abs(q.cx - cx) < 2 * R + 1);
    while (dekat.some((q) => (q.cx - cx) ** 2 + (q.dy - dy) ** 2 < (2 * R + 1) ** 2)) dy += 1;
    const titik = { ...p, cx, dy, cy: arah * dy };
    terpasang[p.diagnosis].push(titik);
    hasil.push(titik);
  }
  return hasil;
}

function Kawanan({ batas, setBatas, pasienId, onPilih }) {
  const [wadah, lebar] = useLebar(900);
  const [sorot, setSorot] = useState(null);
  const seret = useRef(false);
  const m = { kiri: lebar < 600 ? 52 : 74, kanan: 18 };
  const x = scaleLinear().domain([0, 1]).range([m.kiri, lebar - m.kanan]);
  const titik = useMemo(() => susunKawanan(data.pasien_uji, x), [lebar, m.kiri]); // eslint-disable-line react-hooks/exhaustive-deps
  const atas = Math.max(...titik.filter((t) => t.diagnosis === 1).map((t) => t.dy)) + R + 34;
  const bawah = Math.max(...titik.filter((t) => t.diagnosis === 0).map((t) => t.dy)) + R + 40;
  const tinggi = atas + bawah;
  const sumbu = atas;

  const keBatas = (e) => {
    const kotak = e.currentTarget.getBoundingClientRect();
    const nilai = x.invert(e.clientX - kotak.left);
    setBatas(Math.min(0.95, Math.max(0.05, Math.round(nilai * 100) / 100)));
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
        aria-label="Sebaran probabilitas 61 pasien data uji, pasien sakit di atas sumbu dan pasien sehat di bawah"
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
        {[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1].map((t) => (
          <text key={t} className="sumbu-teks" x={x(t)} y={tinggi - 6} textAnchor="middle">{angka(t, 1)}</text>
        ))}
        <text className="sisi-label sakit" x={m.kiri - 8} y={sumbu - 8} textAnchor="end">sakit ▲</text>
        <text className="sisi-label sehat" x={m.kiri - 8} y={sumbu + 18} textAnchor="end">sehat ▼</text>
        {titik.map((t) => (
          <g
            key={t.id}
            transform={`translate(${t.cx} ${sumbu + t.cy})`}
            onPointerEnter={() => setSorot({ t, x: t.cx, y: sumbu + t.cy, lebar })}
            onPointerLeave={() => setSorot(null)}
            onClick={() => onPilih(t)}
            className="titik-interaktif"
          >
            <TitikPasien cx={0} cy={0} r={R} sakit={t.diagnosis === 1} dirujuk={t.probabilitas >= batas} sorot={t.id === pasienId} />
            {t.id === pasienId && <circle className="cincin-pilih" r={R + 4} />}
            <circle data-pasien={t.id} r={R + 3} fill="transparent" />
          </g>
        ))}
        <g className="garis-batas" transform={`translate(${x(batas)} 0)`}>
          <line y1={22} y2={tinggi - 22} />
          <rect x={-34} y={tinggi - 58} width={68} height={22} rx={11} />
          <text y={tinggi - 43} textAnchor="middle">◂ {angka(batas)} ▸</text>
        </g>
      </svg>
      <Tooltip posisi={sorot}>
        {sorot && (
          <>
            <strong>Pasien uji #{sorot.t.id}</strong>
            <span>{sorot.t.diagnosis ? "Sebenarnya sakit jantung" : "Sebenarnya sehat"}</span>
            <span>Probabilitas {angka(sorot.t.probabilitas)} · {zonaRisiko(sorot.t.probabilitas)}</span>
            <span className="tooltip-kecil">{sorot.t.faktor}</span>
            <span className="tooltip-kecil">Klik untuk melihat pasien ini di simulator</span>
          </>
        )}
      </Tooltip>
    </div>
  );
}

// Diagram alur: 61 pasien → dirujuk / tidak → hasil sebenarnya
function AlurPasien({ cm }) {
  const [wadah, lebar] = useLebar(520);
  const tinggi = 250;
  const celah = 12;
  const lebarSimpul = 12;
  const total = cm.TP + cm.FN + cm.FP + cm.TN;
  const skala = (tinggi - celah * 3) / total;
  const xKiri = 4;
  const xTengah = Math.round(lebar * 0.34);
  const xKanan = Math.round(lebar * 0.55);

  const dirujuk = cm.TP + cm.FP;
  const tengah = [
    { kode: "dirujuk", label: `Dirujuk ${dirujuk}`, y: 0, n: dirujuk },
    { kode: "tidak", label: `Tidak dirujuk ${total - dirujuk}`, y: dirujuk * skala + celah * 2, n: total - dirujuk },
  ];
  const kanan = [
    { kode: "TP", n: cm.TP, label: "sakit, terdeteksi", dari: 0 },
    { kode: "FP", n: cm.FP, label: "sehat, dirujuk", dari: 0 },
    { kode: "FN", n: cm.FN, label: "sakit, terlewat", dari: 1 },
    { kode: "TN", n: cm.TN, label: "sehat, tidak dirujuk", dari: 1 },
  ];
  let yKanan = 0;
  kanan.forEach((k, i) => {
    k.y = yKanan;
    yKanan += k.n * skala + (i === 1 ? celah * 2 : celah * 0.67);
  });
  const offsetTengah = [0, 0];
  const pita = (x0, y0, x1, y1, h) => {
    const mx = (x0 + x1) / 2;
    return `M${x0},${y0} C${mx},${y0} ${mx},${y1} ${x1},${y1} L${x1},${y1 + h} C${mx},${y1 + h} ${mx},${y0 + h} ${x0},${y0 + h} Z`;
  };

  return (
    <div ref={wadah} className="alur">
      <svg width={lebar} height={tinggi + 4} role="img" aria-label={`Alur pasien: ${cm.TP} sakit terdeteksi, ${cm.FN} terlewat, ${cm.FP} sehat dirujuk, ${cm.TN} sehat tidak dirujuk`}>
        {tengah.map((t) => (
          <path key={t.kode} className={`pita-alur awal ${t.kode}`} d={pita(xKiri + lebarSimpul, t.y, xTengah, t.y, t.n * skala)} />
        ))}
        {kanan.map((k) => {
          const sumber = tengah[k.dari];
          const y0 = sumber.y + offsetTengah[k.dari];
          offsetTengah[k.dari] += k.n * skala;
          return k.n > 0 ? <path key={k.kode} className={`pita-alur hasil-${k.kode}`} d={pita(xTengah + lebarSimpul, y0, xKanan, k.y, k.n * skala)} /> : null;
        })}
        <rect className="simpul" x={xKiri} y={0} width={lebarSimpul} height={total * skala + celah * 2} />
        {tengah.map((t) => <rect key={t.kode} className="simpul" x={xTengah} y={t.y} width={lebarSimpul} height={Math.max(1, t.n * skala)} />)}
        {kanan.map((k) => <rect key={k.kode} className={`simpul hasil-${k.kode}`} x={xKanan} y={k.y} width={lebarSimpul} height={Math.max(1.5, k.n * skala)} />)}
        <text className="alur-label" x={xKiri + lebarSimpul + 6} y={tinggi / 2 - 4}>{total}</text>
        <text className="alur-label kecil" x={xKiri + lebarSimpul + 6} y={tinggi / 2 + 12}>pasien</text>
        {tengah.map((t) => (
          <text key={t.kode} className="alur-label kecil" x={xTengah - 6} y={t.y + Math.max(t.n * skala, 12) / 2 + 4} textAnchor="end">{t.label}</text>
        ))}
        {kanan.map((k) => (
          <text key={k.kode} className={`alur-label hasil-${k.kode}`} x={xKanan + lebarSimpul + 8} y={k.y + Math.max(k.n * skala, 10) / 2 + 4}>
            <tspan className="alur-angka">{k.n}</tspan> {k.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

function KurvaLatih({ batas }) {
  const [wadah, lebar] = useLebar(360);
  const tinggi = 220;
  const m = { kiri: 34, kanan: 20, atas: 10, bawah: 30 };
  const x = scaleLinear().domain([0.5, 0.15]).range([m.kiri, lebar - m.kanan]);
  const y = scaleLinear().domain([0.5, 1]).range([tinggi - m.bawah, m.atas]);
  const garis = (k) => line().x((d) => x(d.batas)).y((d) => y(d[k]))(data.batas_oof);
  return (
    <div ref={wadah}>
      <svg width={lebar} height={tinggi} role="img" aria-label="Recall dan presisi out-of-fold data latih untuk setiap batas">
        {[0.5, 0.6, 0.7, 0.8, 0.9, 1].map((t) => (
          <g key={t}>
            <line className="grid" x1={x(0.5)} x2={x(0.15)} y1={y(t)} y2={y(t)} />
            <text className="sumbu-teks" x={m.kiri - 6} y={y(t) + 4} textAnchor="end">{angka(t, 1)}</text>
          </g>
        ))}
        {data.batas_oof.map((d) => (
          <text key={d.batas} className="sumbu-teks" x={x(d.batas)} y={tinggi - 10} textAnchor="middle">{angka(d.batas)}</text>
        ))}
        <line className="target" x1={x(0.5)} x2={x(0.15)} y1={y(data.target_recall)} y2={y(data.target_recall)} />
        <text className="anotasi" x={x(0.5) + 2} y={y(data.target_recall) - 5}>target recall {angka(data.target_recall)}</text>
        <line className="garis-resmi" x1={x(data.batas_skrining)} x2={x(data.batas_skrining)} y1={m.atas} y2={tinggi - m.bawah} />
        {batas >= 0.15 && batas <= 0.5 && (
          <line className="garis-sekarang" x1={x(batas)} x2={x(batas)} y1={m.atas} y2={tinggi - m.bawah} />
        )}
        <path className="kurva model-lr" d={garis("recall")} />
        <path className="kurva presisi" d={garis("precision")} />
        {data.batas_oof.map((d) => (
          <g key={d.batas}>
            <circle className="titik-kurva model-lr" cx={x(d.batas)} cy={y(d.recall)} r="3.5" />
            <circle className="titik-kurva presisi" cx={x(d.batas)} cy={y(d.precision)} r="3.5" />
          </g>
        ))}
      </svg>
      <ul className="legenda">
        <li><span className="garis-legenda model-lr" />Recall</li>
        <li><span className="garis-legenda presisi" />Presisi</li>
        <li><span className="garis-legenda resmi" />Batas {angka(data.batas_skrining)}</li>
      </ul>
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
      eyebrow="Batas rujukan"
      judul="Pengaruh batas probabilitas"
      lebar
      catatan={
        <>
          <p>
            Grafik ini menempatkan 61 pasien data uji menurut probabilitas sakit dari model. Pasien sakit berada di atas garis tengah dan pasien
            sehat di bawahnya. Pasien di sebelah kanan garis batas dirujuk. Garis batas bisa digeser.
          </p>
          <p>
            Batas {angka(data.batas_skrining)} dipilih dari data latih, yaitu batas tertinggi yang menghasilkan recall minimal{" "}
            {angka(data.target_recall)} pada prediksi out-of-fold. Data uji hanya dipakai untuk mengecek hasilnya.
          </p>
          <div className="pengatur-batas">
            <label htmlFor="batas-slider">Batas rujukan <strong>{angka(batas)}</strong></label>
            <input id="batas-slider" type="range" min="0.05" max="0.95" step="0.01" value={batas} onChange={(e) => setBatas(Number(e.target.value))} />
            <button type="button" className="tombol-teks" disabled={resmi} onClick={() => setBatas(data.batas_skrining)}>
              {resmi ? "Batas 0,30 dipakai" : `Kembali ke ${angka(data.batas_skrining)}`}
            </button>
          </div>
          <dl className="angka-batas">
            <div><dt>Recall</dt><dd>{angka(recall)}</dd></div>
            <div><dt>Presisi</dt><dd>{angka(presisi)}</dd></div>
            <div className="bahaya"><dt>Sakit terlewat</dt><dd>{cm.FN}</dd></div>
            <div><dt>Dirujuk</dt><dd>{persen((cm.TP + cm.FP) / 61)}</dd></div>
          </dl>
        </>
      }
    >
      <Kawanan batas={batas} setBatas={setBatas} pasienId={pasienId} onPilih={onPilih} />
      <div className="dua-panel">
        <div className="panel">
          <h3>Alur pasien</h3>
          <p className="panel-ket">Jumlah pasien di setiap kelompok pada batas {angka(batas)}.</p>
          <AlurPasien cm={cm} />
        </div>
        <div className="panel">
          <h3>Recall dan presisi pada data latih</h3>
          <p className="panel-ket">Prediksi out-of-fold dari 241 pasien data latih. Garis merah menandai batas {angka(data.batas_skrining)}.</p>
          <KurvaLatih batas={batas} />
        </div>
      </div>
    </Bab>
  );
}
