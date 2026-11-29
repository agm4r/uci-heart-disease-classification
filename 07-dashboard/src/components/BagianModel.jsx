import { useState } from "react";
import { scaleLinear } from "d3-scale";
import { curveStepAfter, line } from "d3-shape";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { useLebar } from "../lib/hooks.js";
import Bab, { Tooltip } from "./Bab.jsx";
import IkonPasien, { LegendaIkon } from "./IkonPasien.jsx";

const KODE = { SVM: "svm", KNN: "knn", "Logistic Regression": "lr" };

export function hitungCm(batas) {
  const cm = { TP: 0, FN: 0, FP: 0, TN: 0 };
  for (const p of data.pasien_uji) {
    const dirujuk = p.probabilitas >= batas;
    if (p.diagnosis === 1) cm[dirujuk ? "TP" : "FN"] += 1;
    else cm[dirujuk ? "FP" : "TN"] += 1;
  }
  return cm;
}

function KartuModel({ nama, kode, keterangan, cm, auc, sistem = false }) {
  const recall = cm.TP / (cm.TP + cm.FN);
  const presisi = cm.TP / (cm.TP + cm.FP);
  return (
    <figure className={`kartu-model ${sistem ? "sistem" : ""}`}>
      <figcaption>
        <span className={`penanda model-${kode}`} aria-hidden="true" />
        <span className="kartu-model-nama">{nama}</span>
        <span className="kartu-model-ket">{keterangan}</span>
      </figcaption>
      <IkonPasien cm={cm} label={`${nama}: ${cm.TP} sakit terdeteksi, ${cm.FN} terlewat, ${cm.FP} sehat ikut dirujuk, ${cm.TN} sehat tidak dirujuk`} />
      <dl className="statistik-mini">
        <div><dt>Recall</dt><dd>{angka(recall)}</dd></div>
        <div><dt>Presisi</dt><dd>{angka(presisi)}</dd></div>
        <div className="bahaya"><dt>Lolos</dt><dd>{cm.FN}</dd></div>
        {auc !== undefined && <div><dt>AUC</dt><dd>{angka(auc, 3)}</dd></div>}
      </dl>
    </figure>
  );
}

function KurvaRoc() {
  const [wadah, lebar] = useLebar(560);
  const [sorot, setSorot] = useState(null);
  const tinggi = Math.min(lebar, 380);
  const m = { kiri: 46, kanan: 16, atas: 14, bawah: 42 };
  const x = scaleLinear().domain([0, 1]).range([m.kiri, lebar - m.kanan]);
  const y = scaleLinear().domain([0, 1]).range([tinggi - m.bawah, m.atas]);
  const garis = line().x((d) => x(d[0])).y((d) => y(d[1])).curve(curveStepAfter);
  const lr = data.model.find((mm) => mm.nama === data.model_terpilih);
  const cmSkrining = hitungCm(data.batas_skrining);
  const titikOperasi = [
    ...data.model.map((mm) => ({
      nama: mm.nama, kode: KODE[mm.nama], batas: "0,5",
      fpr: mm.cm.FP / (mm.cm.FP + mm.cm.TN), tpr: mm.cm.TP / (mm.cm.TP + mm.cm.FN),
    })),
    {
      nama: `${lr.nama}`, kode: "lr", batas: angka(data.batas_skrining), skrining: true,
      fpr: cmSkrining.FP / (cmSkrining.FP + cmSkrining.TN), tpr: cmSkrining.TP / (cmSkrining.TP + cmSkrining.FN),
    },
  ];
  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1];

  return (
    <div className="roc" ref={wadah}>
      <svg width={lebar} height={tinggi} role="img" aria-label="ROC curve ketiga model pada data uji dengan titik operasi">
        {ticks.map((t) => (
          <g key={t}>
            <line className="grid" x1={x(t)} x2={x(t)} y1={y(0)} y2={y(1)} />
            <line className="grid" x1={x(0)} x2={x(1)} y1={y(t)} y2={y(t)} />
            <text className="sumbu-teks" x={x(t)} y={y(0) + 16} textAnchor="middle">{angka(t, 1)}</text>
            <text className="sumbu-teks" x={x(0) - 8} y={y(t) + 4} textAnchor="end">{angka(t, 1)}</text>
          </g>
        ))}
        <line className="diagonal" x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} />
        <text className="sumbu-judul" x={(x(0) + x(1)) / 2} y={tinggi - 6} textAnchor="middle">Pasien sehat yang ikut dirujuk (FPR)</text>
        <text className="sumbu-judul" transform={`translate(12 ${(y(0) + y(1)) / 2}) rotate(-90)`} textAnchor="middle">Pasien sakit terdeteksi (recall)</text>
        {data.model.map((mm) => (
          <path key={mm.nama} className={`kurva model-${KODE[mm.nama]}`} d={garis(mm.roc.fpr.map((f, i) => [f, mm.roc.tpr[i]]))} />
        ))}
        {titikOperasi.map((t, i) => (
          <g key={i} onPointerEnter={(e) => setSorot({ t, x: x(t.fpr), y: y(t.tpr), lebar })} onPointerLeave={() => setSorot(null)}>
            {t.skrining ? (
              <rect className={`operasi skrining model-${t.kode}`} x={x(t.fpr) - 7} y={y(t.tpr) - 7} width="14" height="14" transform={`rotate(45 ${x(t.fpr)} ${y(t.tpr)})`} />
            ) : (
              <circle className={`operasi model-${t.kode}`} cx={x(t.fpr)} cy={y(t.tpr)} r="6" />
            )}
            <circle cx={x(t.fpr)} cy={y(t.tpr)} r="14" fill="transparent" />
          </g>
        ))}
        <line className="penunjuk" x1={x(titikOperasi[3].fpr) + 6} y1={y(titikOperasi[3].tpr) + 6} x2={x(0.5)} y2={y(0.62)} />
        <text className="anotasi" x={x(0.5) + 4} y={y(0.62) + 14}>Logistic Regression, batas {angka(data.batas_skrining)}</text>
        <text className="anotasi lemah" x={x(0.5) + 4} y={y(0.62) + 28}>recall {angka(titikOperasi[3].tpr)}, FPR {angka(titikOperasi[3].fpr)}</text>
      </svg>
      <Tooltip posisi={sorot}>
        {sorot && (
          <>
            <strong>{sorot.t.nama}, batas {sorot.t.batas}</strong>
            <span>Recall {angka(sorot.t.tpr)} · FPR {angka(sorot.t.fpr)}</span>
          </>
        )}
      </Tooltip>
      <ul className="legenda">
        {data.model.map((mm) => (
          <li key={mm.nama}><span className={`garis-legenda model-${KODE[mm.nama]}`} />{mm.nama} · AUC {angka(mm.uji.roc_auc, 3)}</li>
        ))}
        <li><span className="bentuk-legenda bulat" />batas 0,5</li>
        <li><span className="bentuk-legenda wajik" />batas {angka(data.batas_skrining)}</li>
      </ul>
    </div>
  );
}

export default function BagianModel() {
  const lr = data.model.find((mm) => mm.nama === data.model_terpilih);
  return (
    <Bab
      id="model"
      eyebrow="Evaluasi pada data uji"
      judul="Perbandingan tiga model"
      lebar
      catatan={
        <>
          <p>
            Satu titik mewakili satu pasien data uji. Merah berarti pasien sakit jantung dan biru berarti sehat. Titik penuh berarti pasien
            dirujuk oleh model, sedangkan lingkaran kosong berarti tidak dirujuk.
          </p>
          <p>
            Lingkaran merah adalah pasien sakit yang tidak terdeteksi. Dengan batas 0,5, SVM melewatkan 7 pasien, sedangkan KNN dan Logistic
            Regression masing-masing 6 pasien. Dengan batas {angka(data.batas_skrining)}, Logistic Regression hanya melewatkan{" "}
            {hitungCm(data.batas_skrining).FN} pasien.
          </p>
          <LegendaIkon />
        </>
      }
    >
      <div className="deret-model">
        {data.model.map((mm) => (
          <KartuModel key={mm.nama} nama={mm.nama} kode={KODE[mm.nama]} keterangan={`${mm.parameter} · batas 0,5`} cm={mm.cm} auc={mm.uji.roc_auc} />
        ))}
        <KartuModel nama="LR, batas 0,30" kode="lr" keterangan={`${lr.parameter} · batas skrining`}
          cm={hitungCm(data.batas_skrining)} sistem />
      </div>
      <div className="dua-panel">
        <div className="panel">
          <h3>ROC curve</h3>
          <p className="panel-ket">Titik menunjukkan posisi setiap model pada batas yang dipakai.</p>
          <KurvaRoc />
        </div>
        <div className="panel">
          <h3>Cross-validation sebelum dan sesudah tuning</h3>
          <p className="panel-ket">Rata-rata 5 fold pada data latih. Angka kiri adalah baseline, angka kanan hasil GridSearchCV.</p>
          <div className="tabel-gulir">
            <table className="tabel">
              <thead>
                <tr><th>Model</th><th className="angka">Recall</th><th className="angka">Presisi</th><th className="angka">AUC</th></tr>
              </thead>
              <tbody>
                {data.model.map((mm) => (
                  <tr key={mm.nama} className={mm.nama === data.model_terpilih ? "terpilih" : ""}>
                    <th scope="row">
                      <span className={`penanda model-${KODE[mm.nama]}`} aria-hidden="true" />{mm.nama}
                      <code className="param">{mm.parameter}</code>
                    </th>
                    {["recall", "precision", "roc_auc"].map((k) => (
                      <td key={k} className="angka">
                        <span className="sebelum">{angka(mm.baseline[k])}</span>
                        <span className="panah" aria-label="menjadi">→</span>
                        <span className={mm.cv[k] > mm.baseline[k] ? "naik" : mm.cv[k] < mm.baseline[k] ? "turun" : ""}>{angka(mm.cv[k])}</span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="panel-ket">
            Setelah tuning, recall ketiga model hanya berbeda paling banyak 0,03. {data.model_terpilih} dipilih karena presisi dan AUC-nya
            paling tinggi, dan koefisiennya bisa dijelaskan kepada dokter.
          </p>
        </div>
      </div>
    </Bab>
  );
}
