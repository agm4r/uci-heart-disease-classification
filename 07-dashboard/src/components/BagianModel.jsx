import data from "../data.js";
import { angka } from "../lib/format.js";
import Bab from "./Bab.jsx";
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

function KartuModel({ nama, kode, keterangan, cm, auc, utama = false }) {
  const recall = cm.TP / (cm.TP + cm.FN);
  const presisi = cm.TP / (cm.TP + cm.FP);
  return (
    <figure className={`kartu-model ${utama ? "utama" : ""}`}>
      <figcaption>
        <span className={`penanda model-${kode}`} aria-hidden="true" />
        <span className="kartu-model-nama">{nama}</span>
        <span className="kartu-model-ket">{keterangan}</span>
      </figcaption>
      <IkonPasien cm={cm} label={`${nama}: ${cm.TP} sakit dirujuk, ${cm.FN} sakit tidak dirujuk, ${cm.FP} sehat dirujuk, ${cm.TN} sehat tidak dirujuk`} />
      <dl className="statistik-mini">
        <div><dt>Recall</dt><dd>{angka(recall)}</dd></div>
        <div><dt>Presisi</dt><dd>{angka(presisi)}</dd></div>
        <div className="bahaya"><dt>Terlewat</dt><dd>{cm.FN}</dd></div>
        {auc !== undefined && <div><dt>AUC</dt><dd>{angka(auc, 2)}</dd></div>}
      </dl>
    </figure>
  );
}

export default function BagianModel() {
  const lr = data.model.find((mm) => mm.nama === data.model_terpilih);
  const cmSkrining = hitungCm(data.batas_skrining);
  return (
    <Bab
      id="model"
      label="Evaluasi pada data uji"
      judul="Perbandingan tiga model"
      catatan={
        <>
          <p>
            Satu titik mewakili satu pasien data uji. Warna menunjukkan diagnosis sebenarnya, dan titik penuh berarti pasien dirujuk oleh model.
          </p>
          <p>
            Dengan batas 0,5, SVM melewatkan {data.model[0].cm.FN} pasien sakit, sedangkan KNN dan Logistic Regression masing-masing{" "}
            {lr.cm.FN} pasien. Logistic Regression dengan batas {angka(data.batas_skrining)} hanya melewatkan {cmSkrining.FN} pasien.
          </p>
          <LegendaIkon />
        </>
      }
    >
      <div className="deret-model">
        {data.model.map((mm) => (
          <KartuModel key={mm.nama} nama={mm.nama} kode={KODE[mm.nama]} keterangan="batas 0,5" cm={mm.cm} auc={mm.uji.roc_auc} />
        ))}
        <KartuModel nama="Logistic Regression" kode="lr" keterangan={`batas ${angka(data.batas_skrining)} (dipakai)`} cm={cmSkrining} utama />
      </div>
    </Bab>
  );
}
