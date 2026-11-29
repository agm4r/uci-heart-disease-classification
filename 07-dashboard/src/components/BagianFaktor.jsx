import { useState } from "react";
import { scaleLinear, scaleLog } from "d3-scale";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { useLebar } from "../lib/hooks.js";
import { KELOMPOK_FITUR } from "../lib/klinis.js";
import Bab, { Pilihan, Tooltip } from "./Bab.jsx";

const P = data.pipeline_lr;
const SD = Object.fromEntries(P.numerik.kolom.map((k, i) => [k, P.numerik.scale[i]]));
const SATUAN = { age: "tahun", trestbps: "mm Hg", chol: "mg/dl", thalach: "bpm", oldpeak: "mm" };
const KODE = { SVM: "svm", KNN: "knn", "Logistic Regression": "lr" };

function satuanKoef(fitur) {
  if (SD[fitur]) return `per ${angka(SD[fitur], fitur === "oldpeak" ? 1 : 0)} ${SATUAN[fitur]}`;
  if (fitur === "ca") return "per pembuluh";
  return null;
}

function PlotHutan() {
  const [wadah, lebar] = useLebar(820);
  const [sorot, setSorot] = useState(null);
  const peta = Object.fromEntries(data.koefisien.map((k) => [k.fitur, k]));
  const sempit = lebar < 640;
  const kolomLabel = sempit ? 150 : 250;
  const kolomTeks = sempit ? 0 : 150;
  const x = scaleLog().domain([0.4, 3]).range([kolomLabel + 10, lebar - kolomTeks - 12]);
  const tinggiBaris = 24;
  const baris = [];
  let y = 30;
  for (const [kelompok, fitur] of KELOMPOK_FITUR) {
    baris.push({ jenis: "kelompok", label: kelompok, y });
    y += tinggiBaris;
    for (const f of fitur) {
      baris.push({ jenis: "fitur", ...peta[f], y });
      y += tinggiBaris;
    }
    y += 6;
  }
  const tinggi = y + 8;
  const ticks = [0.4, 0.5, 0.7, 1, 1.5, 2, 3];

  return (
    <div className="hutan" ref={wadah}>
      <svg width={lebar} height={tinggi} role="img" aria-label="Forest plot odds ratio Logistic Regression dengan interval kepercayaan 95 persen">
        <text className="sumbu-judul" x={x(0.6)} y={12} textAnchor="middle">menurunkan risiko</text>
        <text className="sumbu-judul" x={x(1.7)} y={12} textAnchor="middle">menaikkan risiko</text>
        {ticks.map((t) => (
          <g key={t}>
            <line className={t === 1 ? "garis-netral" : "grid"} x1={x(t)} x2={x(t)} y1={22} y2={tinggi - 18} />
            <text className="sumbu-teks" x={x(t)} y={tinggi - 4} textAnchor="middle">{angka(t, t < 1 ? 1 : t % 1 ? 1 : 0)}</text>
          </g>
        ))}
        {!sempit && <text className="kolom-judul" x={lebar - 8} y={24} textAnchor="end">OR [IK 95%]</text>}
        {baris.map((b) =>
          b.jenis === "kelompok" ? (
            <text key={b.label} className="kelompok-label" x={0} y={b.y + 15}>{b.label}</text>
          ) : (
            <g key={b.fitur} className="baris-hutan"
              onPointerEnter={() => setSorot({ b, x: x(b.odds_ratio), y: b.y, lebar })} onPointerLeave={() => setSorot(null)}>
              <rect className="baris-latar" x={0} y={b.y + 1} width={lebar} height={tinggiBaris - 2} />
              <text className="baris-label" x={12} y={b.y + 16}>
                {b.arti.replace(/ \(\w+\)$/, "")}
                {satuanKoef(b.fitur) && <tspan className="satuan"> {satuanKoef(b.fitur)}</tspan>}
              </text>
              <line className="ik" x1={x(Math.exp(b.ci_bawah))} x2={x(Math.exp(b.ci_atas))} y1={b.y + 12} y2={b.y + 12} />
              <rect
                className={`kotak-or ${Math.exp(b.ci_bawah) > 1 ? "naik" : Math.exp(b.ci_atas) < 1 ? "turun" : "netral"}`}
                x={x(b.odds_ratio) - 5} y={b.y + 7} width="10" height="10"
              />
              {!sempit && (
                <text className="baris-nilai" x={lebar - 8} y={b.y + 16} textAnchor="end">
                  {angka(b.odds_ratio)} [{angka(Math.exp(b.ci_bawah))}–{angka(Math.exp(b.ci_atas))}]
                </text>
              )}
            </g>
          ),
        )}
      </svg>
      <Tooltip posisi={sorot}>
        {sorot && (
          <>
            <strong>{sorot.b.arti}</strong>
            <span>Odds ratio {angka(sorot.b.odds_ratio)} {satuanKoef(sorot.b.fitur) ?? "bila ada"}</span>
            <span>IK 95% {angka(Math.exp(sorot.b.ci_bawah))} sampai {angka(Math.exp(sorot.b.ci_atas))}</span>
            <span className="tooltip-kecil">Koefisien {angka(sorot.b.koefisien, 3)} (log-odds)</span>
          </>
        )}
      </Tooltip>
    </div>
  );
}

function PlotHalter() {
  const [wadah, lebar] = useLebar(820);
  const sempit = lebar < 640;
  const kolomLabel = sempit ? 150 : 250;
  const urut = [...data.permutation].sort((a, b) => b.rata_rata - a.rata_rata);
  const model = data.model.map((m) => m.nama);
  const semua = urut.flatMap((p) => model.map((m) => p[m]));
  const x = scaleLinear().domain([Math.min(-0.01, ...semua), Math.max(...semua) + 0.01]).nice().range([kolomLabel + 10, lebar - 16]);
  const tinggiBaris = 28;
  const tinggi = 30 + urut.length * tinggiBaris + 24;
  return (
    <div ref={wadah}>
      <svg width={lebar} height={tinggi} role="img" aria-label="Penurunan ROC-AUC saat setiap fitur diacak, untuk ketiga model">
        {x.ticks(6).map((t) => (
          <g key={t}>
            <line className={t === 0 ? "garis-netral" : "grid"} x1={x(t)} x2={x(t)} y1={20} y2={tinggi - 20} />
            <text className="sumbu-teks" x={x(t)} y={tinggi - 6} textAnchor="middle">{angka(t, 2)}</text>
          </g>
        ))}
        <text className="sumbu-judul" x={x.range()[1]} y={12} textAnchor="end">penurunan ROC-AUC saat fitur diacak</text>
        {urut.map((p, i) => {
          const y = 30 + i * tinggiBaris + tinggiBaris / 2;
          const nilai = model.map((m) => p[m]);
          return (
            <g key={p.fitur}>
              <text className="baris-label" x={0} y={y + 4}>{p.arti}</text>
              <line className="halter" x1={x(Math.min(...nilai))} x2={x(Math.max(...nilai))} y1={y} y2={y} />
              <line className="rata" x1={x(p.rata_rata)} x2={x(p.rata_rata)} y1={y - 8} y2={y + 8} />
              {model.map((m) => (
                <circle key={m} className={`titik-model model-${KODE[m]}`} cx={x(p[m])} cy={y} r="5.5">
                  <title>{`${m}: ${angka(p[m], 3)}`}</title>
                </circle>
              ))}
            </g>
          );
        })}
      </svg>
      <ul className="legenda">
        {model.map((m) => <li key={m}><span className={`penanda model-${KODE[m]}`} />{m}</li>)}
        <li><span className="garis-tegak" />rata-rata</li>
      </ul>
    </div>
  );
}

export default function BagianFaktor() {
  const [tampil, setTampil] = useState("or");
  return (
    <Bab
      id="faktor"
      eyebrow="Faktor risiko"
      judul="Odds ratio dan permutation importance"
      lebar
      catatan={
        <>
          <p>
            Odds ratio di atas 1 berarti fitur menaikkan peluang sakit, dan di bawah 1 menurunkannya. Garis horizontal adalah interval
            kepercayaan 95% dari {data.bootstrap_n} sampel bootstrap data latih. Kalau garis memotong angka 1, pengaruh fitur tersebut belum
            bisa dipastikan.
          </p>
          <p>
            Jumlah pembuluh menyempit, thalium reversible defect, dan nyeri dada asymptomatic punya odds ratio di atas 1 dengan interval yang
            tidak memotong 1. Interval kolesterol dan tekanan darah memotong 1, jadi keduanya bukan prediktor kuat pada data ini.
          </p>
          <p>
            Permutation importance mengukur turunnya AUC ketika satu fitur diacak. Ketiga model menempatkan ca sebagai fitur terpenting.
          </p>
        </>
      }
    >
      <div className="panel">
        <div className="panel-kepala">
          <h3>{tampil === "or" ? "Odds ratio Logistic Regression" : "Permutation importance pada data uji"}</h3>
          <Pilihan label="Jenis analisis" nilai={tampil} onChange={setTampil}
            opsi={[{ nilai: "or", label: "Odds ratio (LR)" }, { nilai: "perm", label: "Permutation importance" }]} />
        </div>
        {tampil === "or" ? <PlotHutan /> : <PlotHalter />}
      </div>
    </Bab>
  );
}
