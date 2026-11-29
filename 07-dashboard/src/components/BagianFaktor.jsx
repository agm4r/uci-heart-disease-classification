import { scaleLog } from "d3-scale";
import { useRef } from "react";
import { motion, useInView } from "motion/react";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { useLebar } from "../lib/hooks.js";
import Bab from "./Bab.jsx";

// Fitur yang ditampilkan: faktor yang paling relevan secara klinis, diurutkan menurut odds ratio
const FITUR = ["ca", "thal_3.0", "cp_0.0", "sex", "exang", "oldpeak", "slope_1.0", "trestbps", "chol", "age", "cp_2.0", "slope_2.0", "thalach", "thal_2.0"];
const LABEL = {
  ca: "Pembuluh menyempit (per pembuluh)",
  "thal_3.0": "Thalium reversible defect",
  "cp_0.0": "Nyeri dada asymptomatic",
  sex: "Laki-laki",
  exang: "Angina saat olahraga",
  oldpeak: "Depresi ST (per 1,2 mm)",
  "slope_1.0": "Segmen ST flat",
  trestbps: "Tekanan darah (per 18 mm Hg)",
  chol: "Kolesterol (per 53 mg/dl)",
  age: "Usia (per 9 tahun)",
  "cp_2.0": "Nyeri dada non-anginal",
  "slope_2.0": "Segmen ST upsloping",
  thalach: "Detak jantung maksimum (per 22 bpm)",
  "thal_2.0": "Thalium normal",
};

function PlotHutan() {
  const [wadah, lebar] = useLebar(820);
  const svgRef = useRef(null);
  const terlihat = useInView(svgRef, { once: true, amount: 0.2 });
  const peta = Object.fromEntries(data.koefisien.map((k) => [k.fitur, k]));
  const baris = FITUR.map((f) => peta[f]).sort((a, b) => b.odds_ratio - a.odds_ratio);
  const sempit = lebar < 620;
  const kolomLabel = sempit ? 150 : 250;
  const kolomTeks = sempit ? 0 : 120;
  const x = scaleLog().domain([0.4, 3]).range([kolomLabel + 10, lebar - kolomTeks - 12]);
  const tinggiBaris = 30;
  const tinggi = 34 + baris.length * tinggiBaris + 24;

  return (
    <div ref={wadah}>
      <svg ref={svgRef} width={lebar} height={tinggi} role="img" aria-label="Odds ratio Logistic Regression dengan interval kepercayaan 95 persen">
        <text className="sumbu-judul" x={x(0.63)} y={14} textAnchor="middle">menurunkan risiko</text>
        <text className="sumbu-judul" x={x(1.6)} y={14} textAnchor="middle">menaikkan risiko</text>
        {[0.4, 0.5, 0.7, 1, 1.5, 2, 3].map((t) => (
          <g key={t}>
            <line className={t === 1 ? "garis-netral" : "grid"} x1={x(t)} x2={x(t)} y1={26} y2={tinggi - 20} />
            <text className="sumbu-teks" x={x(t)} y={tinggi - 4} textAnchor="middle">{String(t).replace(".", ",")}</text>
          </g>
        ))}
        {baris.map((b, i) => {
          const y = 34 + i * tinggiBaris + tinggiBaris / 2;
          const bawah = Math.exp(b.ci_bawah);
          const atas = Math.exp(b.ci_atas);
          const kelas = bawah > 1 ? "naik" : atas < 1 ? "turun" : "netral";
          return (
            <g key={b.fitur}>
              <text className="baris-label" x={0} y={y + 4}>{LABEL[b.fitur]}</text>
              <motion.line className="ik" y1={y} y2={y} initial={false}
                animate={terlihat ? { x1: x(bawah), x2: x(atas) } : { x1: x(1), x2: x(1) }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.04, ease: [0.22, 1, 0.36, 1] }} />
              <motion.rect className={`kotak-or ${kelas}`} y={y - 6} width="12" height="12" rx="2" initial={false}
                animate={{ attrX: (terlihat ? x(b.odds_ratio) : x(1)) - 6 }}
                transition={{ duration: 0.6, delay: 0.1 + i * 0.04, ease: [0.22, 1, 0.36, 1] }} />
              {!sempit && (
                <text className="baris-nilai" x={lebar - 8} y={y + 4} textAnchor="end">
                  {angka(b.odds_ratio)} ({angka(bawah)}–{angka(atas)})
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function BagianFaktor() {
  return (
    <Bab
      id="faktor"
      label="Faktor risiko"
      judul="Odds ratio setiap faktor"
      catatan={
        <>
          <p>
            Odds ratio di atas 1 berarti faktor tersebut menaikkan peluang sakit, dan di bawah 1 menurunkannya. Garis menunjukkan interval
            kepercayaan 95% dari {data.bootstrap_n} sampel bootstrap.
          </p>
          <p>
            Pembuluh menyempit, thalium reversible defect, dan nyeri dada asymptomatic paling menaikkan risiko. Interval kolesterol dan tekanan
            darah melewati angka 1, jadi pengaruh keduanya belum jelas pada data ini.
          </p>
        </>
      }
    >
      <div className="panel">
        <PlotHutan />
      </div>
    </Bab>
  );
}
