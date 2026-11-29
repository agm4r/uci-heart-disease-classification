// Icon array: satu titik = satu pasien data uji.
// Warna = diagnosis sebenarnya (merah sakit, biru sehat). Isi = keputusan model (penuh dirujuk, cincin tidak).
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

export function TitikPasien({ cx, cy, r, sakit, dirujuk, sorot = false }) {
  const kelas = `titik-pasien ${sakit ? "sakit" : "sehat"} ${dirujuk ? "dirujuk" : "lolos"} ${sorot ? "sorot" : ""}`;
  return <circle className={kelas} cx={cx} cy={cy} r={dirujuk ? r : r - 0.9} />;
}

export default function IkonPasien({ cm, kolom = 11, r = 6.2, jarak = 16.5, label }) {
  const ikon = susunIkon(cm);
  const baris = Math.ceil(ikon.length / kolom);
  const lebar = kolom * jarak;
  const tinggi = baris * jarak;
  return (
    <svg className="ikon-pasien" viewBox={`0 0 ${lebar} ${tinggi}`} role="img" aria-label={label}>
      {ikon.map((k, i) => (
        <TitikPasien key={i} cx={(i % kolom) * jarak + jarak / 2} cy={Math.floor(i / kolom) * jarak + jarak / 2} r={r}
          sakit={k.sakit} dirujuk={k.dirujuk} sorot={k.jenis === "FN"} />
      ))}
    </svg>
  );
}

export function LegendaIkon() {
  const item = [
    [true, true, "Sakit, dirujuk (TP)"],
    [true, false, "Sakit, tidak dirujuk (FN)"],
    [false, true, "Sehat, dirujuk (FP)"],
    [false, false, "Sehat, tidak dirujuk (TN)"],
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
