import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import data from "../data.js";
import { angka, persen } from "../lib/format.js";
import { useTema } from "../lib/tema.js";
import Kartu, { KotakTooltip } from "./Kartu.jsx";

function hitung(batas) {
  let tp = 0, fn = 0, fp = 0, tn = 0;
  for (const p of data.pasien_uji) {
    const sakit = p.diagnosis === 1;
    const dirujuk = p.probabilitas >= batas;
    if (sakit && dirujuk) tp++;
    else if (sakit) fn++;
    else if (dirujuk) fp++;
    else tn++;
  }
  return { tp, fn, fp, tn, recall: tp / (tp + fn), precision: tp + fp ? tp / (tp + fp) : 0, dirujuk: tp + fp };
}

export default function BatasSkrining() {
  const tema = useTema();
  const resmi = data.batas_skrining;
  const [batas, setBatas] = useState(resmi);
  const h = hitung(batas);
  const bawaan = hitung(0.5);

  const sel = [
    ["TN", h.tn, "sehat, tidak dirujuk", "netral"],
    ["FP", h.fp, "sehat, ikut dirujuk", "waspada"],
    ["FN", h.fn, "sakit, terlewat", "bahaya"],
    ["TP", h.tp, "sakit, terdeteksi", "baik"],
  ];

  return (
    <Kartu
      judul="Memilih batas skrining"
      keterangan={`Batas resmi ${angka(resmi)} dipilih dari data latih (prediksi out-of-fold): batas tertinggi dengan recall minimal ${angka(data.target_recall)}. Geser slider untuk melihat akibatnya pada data uji.`}
      className="lebar"
    >
      <div className="dua-kolom">
        <div>
          <label className="slider-label" htmlFor="batas">
            Batas probabilitas: <strong>{angka(batas)}</strong>
            {Math.abs(batas - resmi) < 1e-9 && <span className="lencana">batas resmi</span>}
          </label>
          <input id="batas" type="range" min="0.05" max="0.95" step="0.01" value={batas}
            onChange={(e) => setBatas(Number(e.target.value))} className="slider" />
          <div className="slider-skala"><span>0,05 (rujuk hampir semua)</span><span>0,95 (rujuk sangat sedikit)</span></div>
          <div className="matriks" role="table" aria-label="Confusion matrix data uji">
            <div className="matriks-kepala" />
            <div className="matriks-kepala">Diprediksi sehat</div>
            <div className="matriks-kepala">Diprediksi sakit</div>
            <div className="matriks-kepala samping">Sebenarnya sehat</div>
            {sel.slice(0, 2).map(([kode, n, ket, jenis]) => (
              <div key={kode} className={`matriks-sel ${jenis}`}><b>{kode} · {n}</b><span>{ket}</span></div>
            ))}
            <div className="matriks-kepala samping">Sebenarnya sakit</div>
            {sel.slice(2).map(([kode, n, ket, jenis]) => (
              <div key={kode} className={`matriks-sel ${jenis}`}><b>{kode} · {n}</b><span>{ket}</span></div>
            ))}
          </div>
          <div className="mini-kpi">
            <div><b>{angka(h.recall)}</b><span>recall (batas 0,5: {angka(bawaan.recall)})</span></div>
            <div><b>{angka(h.precision)}</b><span>precision (batas 0,5: {angka(bawaan.precision)})</span></div>
            <div><b>{h.dirujuk}</b><span>dari 61 pasien dirujuk</span></div>
          </div>
        </div>
        <div>
          <h3 className="sub-judul">Recall dan precision di data latih (out-of-fold)</h3>
          <div className="grafik" style={{ height: 290 }}>
            <ResponsiveContainer>
              <LineChart data={data.batas_oof} margin={{ top: 10, right: 16, bottom: 18, left: -4 }}>
                <CartesianGrid stroke={tema.grid} vertical={false} />
                <XAxis dataKey="batas" type="number" reversed domain={[0.15, 0.5]} ticks={[0.5, 0.45, 0.4, 0.35, 0.3, 0.25, 0.2, 0.15]}
                  tickFormatter={(v) => angka(v)} tick={{ fill: tema.teksLemah, fontSize: 12 }} axisLine={{ stroke: tema.sumbu }} tickLine={false}
                  label={{ value: "Batas probabilitas (makin ke kanan makin rendah)", position: "insideBottom", offset: -10, fill: tema.teksLemah, fontSize: 12 }} />
                <YAxis domain={[0.5, 1]} ticks={[0.5, 0.6, 0.7, 0.8, 0.9, 1]} tickFormatter={(v) => angka(v, 1)}
                  tick={{ fill: tema.teksLemah, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  content={({ active, payload }) =>
                    active && payload?.length ? (
                      <KotakTooltip
                        judul={`Batas ${angka(payload[0].payload.batas)}`}
                        baris={[
                          ...payload.map((p) => [p.color, p.name, angka(p.value)]),
                          [null, "Dirujuk", persen(payload[0].payload.proporsi_dirujuk)],
                          [null, "Pasien sakit terlewat", `${payload[0].payload.pasien_sakit_terlewat} dari 110`],
                        ]}
                      />
                    ) : null
                  }
                />
                <Legend verticalAlign="top" height={28} wrapperStyle={{ fontSize: 13 }} itemSorter={(item) => (item.value === "Recall" ? 0 : 1)} />
                <ReferenceLine y={data.target_recall} stroke={tema.sumbu} strokeDasharray="4 4" />
                <ReferenceLine x={resmi} stroke={tema.zona["Risiko tinggi"]} strokeWidth={1.5}
                  label={{ value: `resmi ${angka(resmi)}`, position: "insideTopRight", fill: tema.zona["Risiko tinggi"], fontSize: 12 }} />
                {batas >= 0.15 && batas <= 0.5 && Math.abs(batas - resmi) > 1e-9 && (
                  <ReferenceLine x={batas} stroke={tema.teksLemah} strokeDasharray="3 3" />
                )}
                <Line dataKey="recall" name="Recall" stroke={tema.model["Logistic Regression"]} strokeWidth={2} dot={{ r: 4 }} isAnimationActive={false} />
                <Line dataKey="precision" name="Precision" stroke={tema.netral} strokeWidth={2} strokeDasharray="6 4" dot={{ r: 4 }} isAnimationActive={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <p className="catatan">
            Data uji hanya dipakai untuk mengukur. Mengubah batas sambil melihat hasil data uji sama saja dengan
            membocorkan data uji, sehingga slider di sini hanya untuk eksplorasi.
          </p>
        </div>
      </div>
    </Kartu>
  );
}
