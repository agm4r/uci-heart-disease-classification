import { useEffect, useRef, useState } from "react";
import BatasSkrining from "./components/BatasSkrining.jsx";
import FaktorRisiko from "./components/FaktorRisiko.jsx";
import { Pilihan } from "./components/Kartu.jsx";
import KurvaRoc from "./components/KurvaRoc.jsx";
import PerbandinganModel from "./components/PerbandinganModel.jsx";
import Ringkasan from "./components/Ringkasan.jsx";
import Simulator, { CONTOH } from "./components/Simulator.jsx";
import TandaRisiko from "./components/TandaRisiko.jsx";
import ZonaPasien from "./components/ZonaPasien.jsx";
import data, { MODEL_TERPILIH } from "./data.js";
import { angka } from "./lib/format.js";
import { PALET, TemaContext } from "./lib/tema.js";

function useModeSistem() {
  const query = "(prefers-color-scheme: dark)";
  const [gelap, setGelap] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const ubah = (e) => setGelap(e.matches);
    mq.addEventListener("change", ubah);
    return () => mq.removeEventListener("change", ubah);
  }, []);
  return gelap;
}

export default function App() {
  const sistemGelap = useModeSistem();
  const [mode, setMode] = useState(() => {
    const dariUrl = new URLSearchParams(window.location.search).get("tema");
    return ["terang", "gelap"].includes(dariUrl) ? dariUrl : "sistem";
  });
  const gelap = mode === "gelap" || (mode === "sistem" && sistemGelap);
  const tema = gelap ? PALET.gelap : PALET.terang;
  const [pasien, setPasien] = useState(CONTOH["Pasien A"]);
  const simulatorRef = useRef(null);

  const bukaDiSimulator = (dataPasien) => {
    setPasien(dataPasien);
    simulatorRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <TemaContext.Provider value={tema}>
      <div className="aplikasi" data-tema={gelap ? "gelap" : "terang"}>
        <header className="kepala">
          <div>
            <p className="kicker">Kelompok 6 · Studi Kasus 4 · Machine Learning</p>
            <h1>Dashboard Skrining Awal Penyakit Jantung</h1>
            <p className="sub">
              Model terpilih: <b>{MODEL_TERPILIH.nama}</b> (<code>{MODEL_TERPILIH.parameter}</code>) · batas skrining{" "}
              <b>{angka(data.batas_skrining)}</b> · {data.ringkasan.jumlah_pasien} pasien ({data.ringkasan.jumlah_latih} latih,{" "}
              {data.ringkasan.jumlah_uji} uji)
            </p>
          </div>
          <Pilihan
            label="Mode tampilan"
            nilai={mode}
            onChange={setMode}
            opsi={[{ nilai: "sistem", label: "Sistem" }, { nilai: "terang", label: "Terang" }, { nilai: "gelap", label: "Gelap" }]}
          />
        </header>

        <main>
          <Ringkasan />
          <div className="grid">
            <PerbandinganModel />
            <KurvaRoc />
            <BatasSkrining />
            <ZonaPasien onBukaSimulator={bukaDiSimulator} />
            <div ref={simulatorRef} className="lebar">
              <Simulator nilai={pasien} setNilai={setPasien} />
            </div>
            <FaktorRisiko />
            <TandaRisiko />
            <section className="kartu keterbatasan">
              <h2>Cara membaca dan keterbatasan</h2>
              <ul>
                <li>Model ini alat bantu skrining, bukan pengganti diagnosis dokter.</li>
                <li>Data berasal dari 302 pasien Cleveland Clinic (1988) yang sudah dirujuk, sehingga perlu divalidasi dengan data rumah sakit sendiri.</li>
                <li>Fitur ca dan thal membutuhkan fluoroskopi dan tes thalium, yang tidak selalu tersedia di pemeriksaan awal.</li>
                <li>Semua angka dibaca dari <code>05-output/dashboard-data.json</code>, hasil notebook bagian 5.11.</li>
              </ul>
            </section>
          </div>
        </main>
      </div>
    </TemaContext.Provider>
  );
}
