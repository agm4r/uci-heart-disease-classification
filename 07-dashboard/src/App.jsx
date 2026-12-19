import { useMemo, useState } from "react";
import { MotionConfig } from "motion/react";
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
  const pilihPasienUji = (p) => {
    setPasien({ label: `Pasien uji #${p.id}`, data: p.data, id: p.id, diagnosis: p.diagnosis });
    document.getElementById("simulator")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    // reducedMotion="user": semua animasi Motion berhenti bila pengguna memilih gerak dikurangi di sistemnya
    <MotionConfig reducedMotion="user">
      <div className="latar-kaca" aria-hidden="true" />
      <NavAtas pasien={pasien} hasil={hasil} mode={mode} setMode={setMode} />
      <Monitor pasien={pasien} hasil={hasil} onPilih={setPasien} />
      <main className="isi">
        <BagianModel />
        <BagianBatas batas={batas} setBatas={setBatas} pasienId={pasien.id} onPilih={pilihPasienUji} />
        <BagianSimulator pasien={pasien} setPasien={setPasien} hasil={hasil} />
        <BagianFaktor />
        <BagianTanda />
        <footer className="penutup">
          <p>
            Dashboard ini alat bantu skrining dan tidak menggantikan diagnosis dokter. Data berasal dari 302 pasien Cleveland Clinic (1988), jadi
            model perlu diuji ulang dengan data rumah sakit sendiri.
          </p>
          <p>
            Angka dibaca dari <code>05-output/dashboard-data.json</code> (notebook bagian 5.11). Model: {MODEL_TERPILIH.nama}{" "}
            <code>{MODEL_TERPILIH.parameter}</code>.
          </p>
          <p className="penutup-kelompok">
            Disusun oleh Kelompok 6, mata kuliah Machine Learning: Wulandari (41524120013), Dio Pratama (41524120002), Agmar Putra (41524120001),
            dan Dandy Fadhil (41524120011).
          </p>
        </footer>
      </main>
    </MotionConfig>
  );
}
