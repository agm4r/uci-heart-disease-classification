import data, { MODEL_TERPILIH } from "../data.js";
import { angka } from "../lib/format.js";

// Empat angka utama hasil sistem skrining pada data uji
export default function Ringkasan() {
  const batas = data.batas_skrining;
  const pasien = data.pasien_uji;
  const sakit = pasien.filter((p) => p.diagnosis === 1);
  const terdeteksi = sakit.filter((p) => p.probabilitas >= batas).length;
  const dirujuk = pasien.filter((p) => p.probabilitas >= batas).length;

  const kpi = [
    { nilai: angka(terdeteksi / sakit.length), label: "Recall skrining", ket: `${terdeteksi} dari ${sakit.length} pasien sakit terdeteksi` },
    { nilai: String(sakit.length - terdeteksi), label: "Pasien sakit terlewat", ket: `dengan batas ${angka(batas)} (batas 0,5: ${MODEL_TERPILIH.cm.FN} pasien)` },
    { nilai: angka(MODEL_TERPILIH.uji.roc_auc, 3), label: "ROC-AUC", ket: `${MODEL_TERPILIH.nama}, tertinggi dari 3 model` },
    { nilai: `${dirujuk}/${pasien.length}`, label: "Pasien dirujuk", ket: "harga yang dibayar untuk recall tinggi" },
  ];

  return (
    <div className="kpi-baris">
      {kpi.map((k) => (
        <div className="kpi" key={k.label}>
          <div className="kpi-nilai">{k.nilai}</div>
          <div className="kpi-label">{k.label}</div>
          <div className="kpi-ket">{k.ket}</div>
        </div>
      ))}
    </div>
  );
}
