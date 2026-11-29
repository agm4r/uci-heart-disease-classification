import { useRef } from "react";
import { motion, useInView } from "motion/react";

// Icon array: satu titik = satu pasien data uji.
// Warna = diagnosis sebenarnya (merah sakit, biru sehat). Isi = keputusan model (penuh dirujuk, lingkaran tidak).
export function susunIkon(cm) {
  const ikon = [];
  const tambah = (n, sakit, dirujuk, jenis) => {
    for (let i = 0; i < n; i++) ikon.push({ sakit, dirujuk, jenis });
  };
  tambah(cm.TP, true, true, "TP");
  tambah(cm.FN, true, false, "FN");
  tambah(cm.FP, false, true, "FP");
  tambah(cm.TN, false, false, "TN");
  return ikon;
}

export function kelasTitik(sakit, dirujuk) {
  return `titik-pasien ${sakit ? "sakit" : "sehat"} ${dirujuk ? "dirujuk" : "lolos"}`;
}

export function TitikPasien({ cx, cy, r, sakit, dirujuk }) {
  return <circle className={kelasTitik(sakit, dirujuk)} cx={cx} cy={cy} r={dirujuk ? r : r - 0.9} />;
}

export default function IkonPasien({ cm, kolom = 11, r = 6.2, jarak = 16.5, label }) {
  const ikon = susunIkon(cm);
  const baris = Math.ceil(ikon.length / kolom);
  const ref = useRef(null);
  const terlihat = useInView(ref, { once: true, amount: 0.3 });
  return (
    <svg ref={ref} className="ikon-pasien" viewBox={`0 0 ${kolom * jarak} ${baris * jarak}`} role="img" aria-label={label}>
      {ikon.map((k, i) => (
        <motion.circle
          key={i}
          className={kelasTitik(k.sakit, k.dirujuk)}
          cx={(i % kolom) * jarak + jarak / 2}
          cy={Math.floor(i / kolom) * jarak + jarak / 2}
          r={k.dirujuk ? r : r - 0.9}
          initial={false}
          animate={terlihat ? { scale: 1, opacity: 1 } : { scale: 0.3, opacity: 0.25 }}
          transition={{ type: "spring", stiffness: 260, damping: 18, delay: terlihat ? i * 0.008 : 0 }}
        />
      ))}
    </svg>
  );
}

export function LegendaIkon() {
  const item = [
    [true, true, "Sakit, dirujuk"],
    [true, false, "Sakit, tidak dirujuk"],
    [false, true, "Sehat, dirujuk"],
    [false, false, "Sehat, tidak dirujuk"],
  ];
  return (
    <ul className="legenda">
      {item.map(([sakit, dirujuk, teks]) => (
        <li key={teks}>
          <svg width="16" height="16" aria-hidden="true"><TitikPasien cx={8} cy={8} r={6} sakit={sakit} dirujuk={dirujuk} /></svg>
          {teks}
        </li>
      ))}
    </ul>
  );
}
