import { motion } from "motion/react";
import data from "../data.js";
import { persen } from "../lib/format.js";
import Bab from "./Bab.jsx";

const TANDA = ["ca ≥ 1", "thal = 3", "cp = 0", "exang = 1", "oldpeak ≥ 2"];

// Satu titik satu pasien: merah sakit, lingkaran biru sehat. Titik naik dari bawah saat terlihat di layar.
function Wafel({ kelompok, urutan }) {
  const kolom = 7;
  const jarak = 11;
  const r = 4.2;
  const n = kelompok.jumlah_pasien;
  const baris = Math.ceil(n / kolom);
  return (
    <svg viewBox={`0 0 ${kolom * jarak} ${baris * jarak}`} width={kolom * jarak} height={baris * jarak} className="wafel"
      role="img" aria-label={`${kelompok.pasien_sakit} dari ${n} pasien sakit`}>
      {Array.from({ length: n }, (_, i) => {
        const b = baris - 1 - Math.floor(i / kolom);
        const sakit = i < kelompok.pasien_sakit;
        return (
          <motion.circle key={i} className={`titik-pasien ${sakit ? "sakit dirujuk" : "sehat lolos"}`}
            cx={(i % kolom) * jarak + jarak / 2} cy={b * jarak + jarak / 2} r={sakit ? r : r - 0.8}
            initial={{ opacity: 0.15, y: 6 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ duration: 0.3, delay: urutan * 0.08 + Math.floor(i / kolom) * 0.025 }} />
        );
      })}
    </svg>
  );
}

export default function BagianTanda() {
  const g = data.tanda_risiko;
  const tigaKeAtas = g.filter((k) => k.jumlah_tanda >= 3);
  const n3 = tigaKeAtas.reduce((s, k) => s + k.jumlah_pasien, 0);
  const s3 = tigaKeAtas.reduce((s, k) => s + k.pasien_sakit, 0);
  return (
    <Bab
      id="tanda"
      label="Tanda risiko"
      judul="Semakin banyak tanda, semakin tinggi risikonya"
      catatan={
        <>
          <p>
            Tanda yang dihitung: <code>{TANDA.join(", ")}</code>.
          </p>
          <p>
            Dari {n3} pasien dengan tiga tanda atau lebih, {s3} sakit jantung ({persen(s3 / n3)}).
          </p>
        </>
      }
    >
      <div className="panel">
        <div className="tumpukan-wafel">
          {g.map((k, i) => (
            <figure key={k.jumlah_tanda} className={k.jumlah_tanda >= 3 ? "prioritas" : ""}>
              <span className="wafel-persen">{persen(k.proporsi_sakit)}</span>
              <Wafel kelompok={k} urutan={i} />
              <figcaption>
                <strong>{k.jumlah_tanda} tanda</strong>
                <span>{k.pasien_sakit} dari {k.jumlah_pasien}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </Bab>
  );
}
