import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import data from "../data.js";
import { persen } from "../lib/format.js";
import { useTema } from "../lib/tema.js";
import Kartu, { KotakTooltip } from "./Kartu.jsx";

export default function TandaRisiko() {
  const tema = useTema();
  const baris = data.tanda_risiko;
  const tiga = baris.filter((b) => b.jumlah_tanda >= 3);
  const nTiga = tiga.reduce((s, b) => s + b.jumlah_pasien, 0);
  const sakitTiga = tiga.reduce((s, b) => s + b.pasien_sakit, 0);

  return (
    <Kartu
      judul="Kombinasi tanda risiko"
      keterangan="Tanda: ca ≥ 1, thal = reversible defect, nyeri dada asymptomatic, angina saat olahraga, depresi ST ≥ 2 mm. Seluruh 302 pasien."
    >
      <div className="grafik" style={{ height: 270 }}>
        <ResponsiveContainer>
          <BarChart data={baris} margin={{ top: 22, right: 8, bottom: 18, left: -8 }}>
            <CartesianGrid vertical={false} stroke={tema.grid} />
            <XAxis dataKey="jumlah_tanda" tick={{ fill: tema.teks, fontSize: 13 }} axisLine={{ stroke: tema.sumbu }} tickLine={false}
              label={{ value: "Jumlah tanda risiko yang dimiliki", position: "insideBottom", offset: -10, fill: tema.teksLemah, fontSize: 12 }} />
            <YAxis domain={[0, 1]} ticks={[0, 0.25, 0.5, 0.75, 1]} tickFormatter={(v) => persen(v)} tick={{ fill: tema.teksLemah, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ fill: tema.grid, opacity: 0.5 }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const b = payload[0].payload;
                return (
                  <KotakTooltip
                    judul={`${b.jumlah_tanda} tanda risiko`}
                    baris={[[tema.sakit, "Proporsi sakit", persen(b.proporsi_sakit)], [null, "Pasien sakit", `${b.pasien_sakit} dari ${b.jumlah_pasien}`]]}
                  />
                );
              }}
            />
            <Bar dataKey="proporsi_sakit" fill={tema.sakit} radius={[4, 4, 0, 0]} maxBarSize={44} isAnimationActive={false}>
              <LabelList dataKey="proporsi_sakit" position="top" formatter={(v) => persen(v)} fill={tema.teks} fontSize={12} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <p className="catatan">
        <b>{persen(sakitTiga / nTiga)}</b> pasien dengan 3 tanda atau lebih menderita penyakit jantung ({sakitTiga} dari {nTiga}).
        Angka ini deskriptif dan perlu divalidasi sebelum dijadikan protokol.
      </p>
    </Kartu>
  );
}
