import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { useTema } from "../lib/tema.js";
import Kartu, { KotakTooltip, Pilihan } from "./Kartu.jsx";

const METRIK = [
  ["recall", "Recall"],
  ["precision", "Precision"],
  ["f1", "F1-Score"],
  ["roc_auc", "ROC-AUC"],
];
const URUTAN_MODEL = data.model.map((m) => m.nama);
const SUMBER = [
  { nilai: "uji", label: "Data uji" },
  { nilai: "cv", label: "CV setelah tuning" },
  { nilai: "baseline", label: "CV baseline" },
];

export default function PerbandinganModel() {
  const tema = useTema();
  const [sumber, setSumber] = useState("uji");
  const baris = METRIK.map(([kunci, label]) => ({
    metrik: label,
    ...Object.fromEntries(data.model.map((m) => [m.nama, m[sumber][kunci]])),
  }));

  return (
    <Kartu
      judul="Perbandingan tiga model"
      keterangan="Data uji: 61 pasien yang tidak pernah dilihat model, batas keputusan 0,5. CV: rata-rata 5 fold di data latih."
      aksi={<Pilihan opsi={SUMBER} nilai={sumber} onChange={setSumber} label="Sumber skor" />}
    >
      <div className="grafik" style={{ height: 300 }}>
        <ResponsiveContainer>
          <BarChart data={baris} margin={{ top: 8, right: 8, bottom: 0, left: -8 }} barGap={2} barCategoryGap="22%">
            <CartesianGrid vertical={false} stroke={tema.grid} />
            <XAxis dataKey="metrik" tick={{ fill: tema.teks, fontSize: 13 }} axisLine={{ stroke: tema.sumbu }} tickLine={false} />
            <YAxis domain={[0.5, 1]} ticks={[0.5, 0.6, 0.7, 0.8, 0.9, 1]} tickFormatter={(v) => angka(v, 1)} tick={{ fill: tema.teksLemah, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: tema.grid, opacity: 0.5 }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <KotakTooltip judul={label} baris={payload.map((p) => [p.color, p.dataKey, angka(p.value, 3)])} />
                ) : null
              }
            />
            <Legend wrapperStyle={{ fontSize: 13, color: tema.teks }} iconType="circle" itemSorter={(item) => URUTAN_MODEL.indexOf(item.value)} />
            {data.model.map((m) => (
              <Bar key={m.nama} dataKey={m.nama} fill={tema.model[m.nama]} radius={[4, 4, 0, 0]} maxBarSize={34} isAnimationActive={false} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="tabel-gulir">
        <table className="tabel">
          <thead>
            <tr>
              <th>Model</th>
              <th className="angka">TP</th>
              <th className="angka">FN</th>
              <th className="angka">TN</th>
              <th className="angka">FP</th>
              <th className="angka">Recall</th>
              <th className="angka">AUC</th>
            </tr>
          </thead>
          <tbody>
            {data.model.map((m) => (
              <tr key={m.nama} className={m.nama === data.model_terpilih ? "terpilih" : ""}>
                <td>
                  <span className="titik" style={{ background: tema.model[m.nama] }} /> {m.nama}
                  {m.nama === data.model_terpilih && <span className="lencana">terpilih</span>}
                  <div className="param"><code>{m.parameter}</code></div>
                </td>
                <td className="angka">{m.cm.TP}</td>
                <td className="angka">{m.cm.FN}</td>
                <td className="angka">{m.cm.TN}</td>
                <td className="angka">{m.cm.FP}</td>
                <td className="angka">{angka(m.uji.recall, 3)}</td>
                <td className="angka">{angka(m.uji.roc_auc, 3)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Kartu>
  );
}
