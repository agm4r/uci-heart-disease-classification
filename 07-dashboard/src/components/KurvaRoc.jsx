import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { useTema } from "../lib/tema.js";
import Kartu, { KotakTooltip } from "./Kartu.jsx";

export default function KurvaRoc() {
  const tema = useTema();
  const seri = data.model.map((m) => ({
    nama: m.nama,
    auc: m.uji.roc_auc,
    titik: m.roc.fpr.map((fpr, i) => ({ fpr, tpr: m.roc.tpr[i] })),
  }));

  return (
    <Kartu judul="ROC curve pada data uji" keterangan="Semakin dekat ke pojok kiri atas, semakin baik model memisahkan pasien sakit dan sehat.">
      <div className="grafik" style={{ height: 330 }}>
        <ResponsiveContainer>
          <LineChart margin={{ top: 8, right: 12, bottom: 18, left: -4 }}>
            <CartesianGrid stroke={tema.grid} />
            <XAxis type="number" dataKey="fpr" domain={[0, 1]} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} tickFormatter={(v) => angka(v, 1)}
              tick={{ fill: tema.teksLemah, fontSize: 12 }} axisLine={{ stroke: tema.sumbu }} tickLine={false}
              label={{ value: "False Positive Rate (pasien sehat ikut dirujuk)", position: "insideBottom", offset: -10, fill: tema.teksLemah, fontSize: 12 }} />
            <YAxis type="number" domain={[0, 1]} ticks={[0, 0.2, 0.4, 0.6, 0.8, 1]} tickFormatter={(v) => angka(v, 1)}
              tick={{ fill: tema.teksLemah, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              content={({ active, payload }) =>
                active && payload?.length ? (
                  <KotakTooltip
                    judul={`FPR ${angka(payload[0].payload.fpr, 2)}`}
                    baris={payload.map((p) => [p.color, `Recall ${p.name}`, angka(p.payload.tpr, 2)])}
                  />
                ) : null
              }
            />
            <Legend verticalAlign="top" height={30} wrapperStyle={{ fontSize: 13 }} iconType="plainline"
              itemSorter={(item) => data.model.findIndex((m) => String(item.value).startsWith(m.nama))} />
            <Line data={[{ fpr: 0, tpr: 0 }, { fpr: 1, tpr: 1 }]} dataKey="tpr" name="Tebakan acak" stroke={tema.sumbu}
              strokeDasharray="5 5" strokeWidth={1.5} dot={false} activeDot={false} legendType="none" isAnimationActive={false} />
            {seri.map((s) => (
              <Line key={s.nama} data={s.titik} dataKey="tpr" name={`${s.nama} (AUC ${angka(s.auc, 3)})`} type="stepAfter"
                stroke={tema.model[s.nama]} strokeWidth={2} dot={false} activeDot={{ r: 5 }} isAnimationActive={false} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
    </Kartu>
  );
}
