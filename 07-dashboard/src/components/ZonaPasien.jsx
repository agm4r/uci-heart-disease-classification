import { useState } from "react";
import { CartesianGrid, Legend, ReferenceArea, ResponsiveContainer, Scatter, ScatterChart, Tooltip, XAxis, YAxis } from "recharts";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { ZONA } from "../lib/model.js";
import { useTema } from "../lib/tema.js";
import Kartu, { KotakTooltip } from "./Kartu.jsx";

const LABEL_DIAGNOSIS = { 0: "Sehat (0)", 1: "Sakit Jantung (1)" };

// Geser vertikal kecil yang tetap (bukan acak) supaya titik pasien tidak saling menutupi
const geser = (id) => (((id * 37) % 41) / 40 - 0.5) * 0.5;

export default function ZonaPasien({ onBukaSimulator }) {
  const tema = useTema();
  const [dipilih, setDipilih] = useState(null);
  const batas = data.batas_skrining;
  const titik = data.pasien_uji.map((p) => ({ ...p, x: p.probabilitas, y: p.diagnosis + geser(p.id) }));
  const rentang = { "Risiko rendah": [0, batas], "Risiko sedang": [batas, 0.5], "Risiko tinggi": [0.5, 1] };
  const ringkas = ZONA.map((z) => {
    const isi = data.pasien_uji.filter((p) => p.zona === z);
    return { zona: z, n: isi.length, sakit: isi.filter((p) => p.diagnosis === 1).length };
  });

  return (
    <Kartu
      judul="Setiap pasien data uji pada zona risiko"
      keterangan="Klik titik untuk melihat detail pasien. Segitiga = sebenarnya sakit, lingkaran = sebenarnya sehat."
      className="lebar"
    >
      <div className="zona-ringkas">
        {ringkas.map((r) => (
          <div key={r.zona} className="zona-chip" style={{ borderColor: tema.zona[r.zona] }}>
            <span className="titik" style={{ background: tema.zona[r.zona] }} />
            <b>{r.zona}</b> {r.n} pasien · {r.sakit} sakit
          </div>
        ))}
      </div>
      <div className="grafik" style={{ height: 300 }}>
        <ResponsiveContainer>
          <ScatterChart margin={{ top: 10, right: 16, bottom: 18, left: 16 }}>
            {ZONA.map((z) => (
              <ReferenceArea key={z} x1={rentang[z][0]} x2={rentang[z][1]} y1={-0.6} y2={1.6} fill={tema.zonaLatar[z]} fillOpacity={1} stroke="none"
                label={{ value: z, position: "insideTop", fill: tema.zona[z], fontSize: 13, fontWeight: 600 }} />
            ))}
            <CartesianGrid stroke={tema.grid} horizontal={false} />
            <XAxis type="number" dataKey="x" domain={[0, 1]} ticks={[0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]}
              tickFormatter={(v) => angka(v, 1)} tick={{ fill: tema.teksLemah, fontSize: 12 }} axisLine={{ stroke: tema.sumbu }} tickLine={false}
              label={{ value: "Probabilitas sakit menurut Logistic Regression", position: "insideBottom", offset: -10, fill: tema.teksLemah, fontSize: 12 }} />
            <YAxis type="number" dataKey="y" domain={[-0.6, 1.6]} ticks={[0, 1]} tickFormatter={(v) => (v === 1 ? "Sebenarnya sakit" : "Sebenarnya sehat")}
              tick={{ fill: tema.teks, fontSize: 12.5 }} axisLine={false} tickLine={false} width={120} />
            <Tooltip
              cursor={false}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload;
                return (
                  <KotakTooltip
                    judul={`Pasien uji #${p.id}`}
                    baris={[
                      [p.diagnosis ? tema.sakit : tema.sehat, "Diagnosis", LABEL_DIAGNOSIS[p.diagnosis]],
                      [null, "Probabilitas", angka(p.probabilitas)],
                      [tema.zona[p.zona], "Zona", p.zona],
                    ]}
                  />
                );
              }}
            />
            <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 13 }} />
            <Scatter name="Sebenarnya sehat" data={titik.filter((t) => t.diagnosis === 0)} fill={tema.sehat} shape="circle"
              stroke="var(--permukaan)" strokeWidth={1.5} onClick={(t) => setDipilih(t.payload ?? t)} cursor="pointer" isAnimationActive={false} />
            <Scatter name="Sebenarnya sakit" data={titik.filter((t) => t.diagnosis === 1)} fill={tema.sakit} shape="triangle"
              stroke="var(--permukaan)" strokeWidth={1.5} onClick={(t) => setDipilih(t.payload ?? t)} cursor="pointer" isAnimationActive={false} />
          </ScatterChart>
        </ResponsiveContainer>
      </div>
      {dipilih && (
        <div className="detail-pasien">
          <div>
            <h3>Pasien uji #{dipilih.id}</h3>
            <p>
              Diagnosis sebenarnya: <b>{LABEL_DIAGNOSIS[dipilih.diagnosis]}</b> · Probabilitas: <b>{angka(dipilih.probabilitas)}</b> ·{" "}
              <span className="lencana-zona" style={{ background: tema.zona[dipilih.zona] }}>{dipilih.zona}</span>
            </p>
            <p>Faktor pemberat utama: {dipilih.faktor}</p>
            {dipilih.diagnosis === 1 && dipilih.zona === "Risiko rendah" && (
              <p className="peringatan">Pasien ini sakit tetapi masuk zona rendah. Inilah alasan keputusan akhir tetap di tangan dokter.</p>
            )}
          </div>
          <button type="button" className="tombol" onClick={() => onBukaSimulator(dipilih.data)}>Buka di simulator</button>
        </div>
      )}
    </Kartu>
  );
}
