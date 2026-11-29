import { angka } from "../lib/format.js";
import { KODE_ZONA } from "../lib/model.js";
import Angka from "./Angka.jsx";
import { Pilihan } from "./Bab.jsx";

const TAUTAN = [
  ["#model", "Model"],
  ["#batas", "Batas rujukan"],
  ["#simulator", "Simulator"],
  ["#faktor", "Faktor risiko"],
];

export default function NavAtas({ pasien, hasil, mode, setMode }) {
  return (
    <nav className="nav" aria-label="Navigasi dashboard">
      <div className="nav-isi">
        <a className="nav-merek" href="#ringkasan">
          <svg width="26" height="16" viewBox="0 0 26 16" aria-hidden="true">
            <path d="M0 9 H7 L9 6 L11 9 L13 1 L15 15 L17 9 H26" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          Skrining Jantung
        </a>
        <ul className="nav-tautan">
          {TAUTAN.map(([href, teks]) => <li key={href}><a href={href}>{teks}</a></li>)}
        </ul>
        <a className={`nav-pasien zona-${KODE_ZONA[hasil.zona]}`} href="#simulator" title="Pasien yang sedang ditampilkan">
          <span className="nav-pasien-nama">{pasien.label}</span>
          <span className="nav-pasien-prob"><Angka nilai={hasil.probabilitas} format={(v) => angka(v)} durasi={0.4} /></span>
        </a>
        <Pilihan label="Mode tampilan" nilai={mode} onChange={setMode}
          opsi={[{ nilai: "sistem", label: "Sistem" }, { nilai: "terang", label: "Terang" }, { nilai: "gelap", label: "Gelap" }]} />
      </div>
    </nav>
  );
}
