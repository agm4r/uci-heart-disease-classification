import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ErrorBar, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { useTema } from "../lib/tema.js";
import Kartu, { KotakTooltip, Pilihan } from "./Kartu.jsx";

const TAMPILAN = [
  { nilai: "koef", label: "Koefisien LR" },
  { nilai: "rata_rata", label: "Permutation: rata-rata" },
  { nilai: "SVM", label: "SVM" },
  { nilai: "KNN", label: "KNN" },
  { nilai: "Logistic Regression", label: "LR" },
];

export default function FaktorRisiko() {
  const tema = useTema();
  const [tampil, setTampil] = useState("koef");
  const koef = tampil === "koef";

  const baris = koef
    ? data.koefisien.map((k) => ({ label: k.arti, nilai: k.koefisien, or: k.odds_ratio }))
    : [...data.permutation]
        .sort((a, b) => b[tampil] - a[tampil])
        .map((p) => ({ label: p.arti, nilai: p[tampil], std: tampil === "rata_rata" ? undefined : p[`std_${tampil}`] }));
  const warnaBatang = (v) =>
    koef ? (v > 0 ? tema.sakit : tema.sehat) : tampil === "rata_rata" ? tema.netral : tema.model[tampil];

  return (
    <Kartu
      judul="Faktor risiko utama"
      keterangan={
        koef
          ? "Koefisien Logistic Regression (log-odds). Merah menaikkan peluang sakit, biru menurunkannya."
          : "Penurunan ROC-AUC di data uji saat fitur diacak 30 kali. Makin panjang, makin diandalkan model."
      }
      aksi={<Pilihan opsi={TAMPILAN} nilai={tampil} onChange={setTampil} label="Jenis analisis" />}
      className="lebar"
    >
      <div className="grafik" style={{ height: koef ? 560 : 400 }}>
        <ResponsiveContainer>
          <BarChart data={baris} layout="vertical" margin={{ top: 4, right: 24, bottom: 4, left: 8 }}>
            <CartesianGrid horizontal={false} stroke={tema.grid} />
            <XAxis type="number" domain={koef ? [-0.8, 0.8] : ["auto", "auto"]} ticks={koef ? [-0.8, -0.6, -0.4, -0.2, 0, 0.2, 0.4, 0.6, 0.8] : undefined}
              tickFormatter={(v) => angka(v, koef ? 1 : 2)} tick={{ fill: tema.teksLemah, fontSize: 12 }}
              axisLine={{ stroke: tema.sumbu }} tickLine={false} />
            <YAxis type="category" dataKey="label" width={250} tick={{ fill: tema.teks, fontSize: 12.5 }} axisLine={false} tickLine={false} interval={0} />
            <ReferenceLine x={0} stroke={tema.teksLemah} />
            <Tooltip
              cursor={{ fill: tema.grid, opacity: 0.5 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const b = payload[0].payload;
                return (
                  <KotakTooltip
                    judul={b.label}
                    baris={
                      koef
                        ? [[warnaBatang(b.nilai), "Koefisien", angka(b.nilai, 3)], [null, "Odds ratio", angka(b.or, 2)]]
                        : [[warnaBatang(b.nilai), "Penurunan AUC", angka(b.nilai, 3)], ...(b.std !== undefined ? [[null, "Std", angka(b.std, 3)]] : [])]
                    }
                  />
                );
              }}
            />
            <Bar dataKey="nilai" radius={[0, 4, 4, 0]} maxBarSize={18} isAnimationActive={false}>
              {baris.map((b) => <Cell key={b.label} fill={warnaBatang(b.nilai)} />)}
              {!koef && tampil !== "rata_rata" && <ErrorBar dataKey="std" width={4} stroke={tema.teksLemah} direction="x" />}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="catatan">
        Kolesterol dan tekanan darah, yang diduga panduan sebagai prediktor terkuat, ternyata lemah di ketiga model.
        Faktor terkuat berasal dari pemeriksaan yang menilai kondisi jantung saat ini: fluoroskopi (ca), tes thalium, dan uji latih jantung.
      </p>
    </Kartu>
  );
}
