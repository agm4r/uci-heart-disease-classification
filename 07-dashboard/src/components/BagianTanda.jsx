import data from "../data.js";
import { persen } from "../lib/format.js";
import Bab from "./Bab.jsx";

const TANDA = [
  ["ca ≥ 1", "Pembuluh menyempit pada fluoroskopi"],
  ["thal = 3", "Tes thalium reversible defect"],
  ["cp = 0", "Nyeri dada asymptomatic"],
  ["exang = 1", "Angina saat olahraga"],
  ["oldpeak ≥ 2", "Depresi segmen ST 2 mm atau lebih"],
];

// Waffle per kelompok: satu titik satu pasien, merah sakit, lingkaran biru sehat
function Wafel({ kelompok }) {
  const kolom = 7;
  const jarak = 11;
  const r = 4.2;
  const n = kelompok.jumlah_pasien;
  const baris = Math.ceil(n / kolom);
  return (
    <svg viewBox={`0 0 ${kolom * jarak} ${baris * jarak}`} width={kolom * jarak} height={baris * jarak} className="wafel"
      role="img" aria-label={`${kelompok.pasien_sakit} dari ${n} pasien sakit`}>
      {Array.from({ length: n }, (_, i) => {
        // isi dari bawah supaya kolom terlihat seperti tumpukan
        const b = baris - 1 - Math.floor(i / kolom);
        const sakit = i < kelompok.pasien_sakit;
        return (
          <circle key={i} className={`titik-pasien ${sakit ? "sakit dirujuk" : "sehat lolos"}`}
            cx={(i % kolom) * jarak + jarak / 2} cy={b * jarak + jarak / 2} r={sakit ? r : r - 0.8} />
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
      eyebrow="Kombinasi tanda risiko"
      judul="Proporsi pasien sakit menurut jumlah tanda risiko"
      lebar
      catatan={
        <>
          <p>Lima tanda yang dihitung:</p>
          <ul className="daftar-tanda">
            {TANDA.map(([kode, teks]) => (
              <li key={kode}><code>{kode}</code>{teks}</li>
            ))}
          </ul>
          <p>
            Ada {n3} pasien dengan tiga tanda atau lebih, dan {s3} di antaranya sakit jantung ({persen(s3 / n3)}). Perhitungan ini memakai
            seluruh {data.ringkasan.jumlah_pasien} pasien dan belum diuji pada data baru.
          </p>
        </>
      }
    >
      <div className="panel">
        <div className="tumpukan-wafel">
          {g.map((k) => (
            <figure key={k.jumlah_tanda} className={k.jumlah_tanda >= 3 ? "prioritas" : ""}>
              <span className="wafel-persen">{persen(k.proporsi_sakit)}</span>
              <Wafel kelompok={k} />
              <figcaption>
                <strong>{k.jumlah_tanda} tanda</strong>
                <span>{k.pasien_sakit} dari {k.jumlah_pasien} sakit</span>
              </figcaption>
            </figure>
          ))}
        </div>
        <p className="panel-ket">
          Satu titik mewakili satu pasien. Titik merah berarti sakit jantung dan lingkaran biru berarti sehat. Kolom berlatar merah muda adalah
          kelompok dengan tiga tanda atau lebih.
        </p>
      </div>
    </Bab>
  );
}
