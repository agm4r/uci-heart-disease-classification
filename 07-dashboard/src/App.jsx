import { useMemo, useState } from "react";
import BagianBatas from "./components/BagianBatas.jsx";
import BagianFaktor from "./components/BagianFaktor.jsx";
import BagianModel from "./components/BagianModel.jsx";
import BagianSimulator from "./components/BagianSimulator.jsx";
import BagianTanda from "./components/BagianTanda.jsx";
import Monitor from "./components/Monitor.jsx";
import NavAtas from "./components/NavAtas.jsx";
import data, { MODEL_TERPILIH } from "./data.js";
import { useModeTampilan } from "./lib/hooks.js";
import { CONTOH } from "./lib/klinis.js";
import { skrining } from "./lib/model.js";

export default function App() {
  const [mode, setMode] = useModeTampilan();
  const [pasien, setPasien] = useState({ label: "Pasien A", data: CONTOH["Pasien A"].data, keterangan: CONTOH["Pasien A"].keterangan });
  const [batas, setBatas] = useState(data.batas_skrining);
  const hasil = useMemo(() => skrining(pasien.data), [pasien.data]);
  const pilihPasienUji = (p) => setPasien({ label: `Pasien uji #${p.id}`, data: p.data, id: p.id, diagnosis: p.diagnosis });

  return (
    <>
      <NavAtas pasien={pasien} hasil={hasil} mode={mode} setMode={setMode} />
      <Monitor pasien={pasien} hasil={hasil} onPilih={setPasien} />
      <main className="isi">
        <BagianModel />
        <BagianBatas batas={batas} setBatas={setBatas} pasienId={pasien.id} onPilih={pilihPasienUji} />
        <BagianSimulator pasien={pasien} setPasien={setPasien} hasil={hasil} />
        <BagianFaktor />
        <BagianTanda />
        <footer className="penutup">
          <div>
            <p className="label-kecil">Keterbatasan</p>
            <ul>
              <li>Dashboard ini adalah alat bantu skrining. Keputusan tetap di tangan dokter, karena 2 pasien sakit di data uji masih tidak terdeteksi.</li>
              <li>Data berasal dari 302 pasien Cleveland Clinic (1988) yang sudah dirujuk untuk angiografi, sehingga model perlu diuji ulang dengan data rumah sakit sendiri.</li>
              <li>Fitur ca dan thal membutuhkan fluoroskopi dan tes thalium, yang belum tentu tersedia pada pemeriksaan awal.</li>
              <li>Hubungan antara fitur dan diagnosis bersifat asosiasi, bukan sebab-akibat.</li>
            </ul>
          </div>
          <div>
            <p className="label-kecil">Sumber data</p>
            <ul>
              <li>Semua angka dibaca dari <code>05-output/dashboard-data.json</code>, yang dibuat oleh notebook bagian 5.11.</li>
              <li>Model: {MODEL_TERPILIH.nama} <code>{MODEL_TERPILIH.parameter}</code>, dilatih pada {data.ringkasan.jumlah_latih} pasien.</li>
              <li>Interval kepercayaan odds ratio dihitung dengan bootstrap {data.bootstrap_n} kali pada data latih.</li>
              <li>Kelompok 6 · Machine Learning · Studi Kasus 4.</li>
            </ul>
          </div>
        </footer>
      </main>
    </>
  );
}
