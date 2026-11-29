import { scaleLinear } from "d3-scale";
import { arc } from "d3-shape";
import data from "../data.js";
import { angka } from "../lib/format.js";
import { useLebar } from "../lib/hooks.js";
import { LABEL } from "../lib/klinis.js";
import { INTERCEPT, KODE_ZONA, logit, sigmoid } from "../lib/model.js";
import Bab from "./Bab.jsx";

const R = data.rentang_fitur;

function Segmen({ id, label, nilai, opsi, onChange }) {
  return (
    <div className="isian">
      <span className="isian-label" id={`${id}-label`}>{label}</span>
      <div className="segmen" role="radiogroup" aria-labelledby={`${id}-label`}>
        {opsi.map(([v, teks]) => (
          <button key={String(v)} type="button" role="radio" aria-checked={nilai === v} onClick={() => onChange(v)}>{teks}</button>
        ))}
      </div>
    </div>
  );
}

function Geser({ id, label, nilai, min, max, langkah = 1, satuan, rujukan, onChange }) {
  return (
    <div className="isian">
      <label className="isian-label" htmlFor={id}>{label}</label>
      <div className="geser">
        <input id={id} type="range" min={min} max={max} step={langkah} value={nilai} onChange={(e) => onChange(Number(e.target.value))} />
        <output htmlFor={id} className="geser-nilai">{langkah < 1 ? angka(nilai, 1) : nilai}<small>{satuan}</small></output>
      </div>
      {rujukan && <span className="isian-rujukan">{rujukan}</span>}
    </div>
  );
}

function Dial({ probabilitas, zona }) {
  const r = 92;
  const sudut = (p) => -Math.PI / 2 + p * Math.PI;
  const busur = (a, b) => arc().innerRadius(r - 16).outerRadius(r).startAngle(sudut(a)).endAngle(sudut(b))();
  const jarum = sudut(probabilitas);
  return (
    <svg className="dial" viewBox="-118 -118 236 138" role="img" aria-label={`Probabilitas sakit ${angka(probabilitas)}, ${zona}`}>
      <path className="busur zona-rendah" d={busur(0, data.batas_skrining)} />
      <path className="busur zona-sedang" d={busur(data.batas_skrining, 0.5)} />
      <path className="busur zona-tinggi" d={busur(0.5, 1)} />
      {[0, data.batas_skrining, 0.5, 1].map((p) => (
        <text key={p} className="sumbu-teks" x={Math.sin(sudut(p)) * (r + 10)} y={-Math.cos(sudut(p)) * (r + 10) + 3}
          textAnchor={p < 0.4 ? "end" : p > 0.6 ? "start" : "middle"}>{angka(p, p === 0 || p === 1 ? 0 : 1)}</text>
      ))}
      <line className="jarum" x1={0} y1={0} x2={Math.sin(jarum) * (r - 24)} y2={-Math.cos(jarum) * (r - 24)} />
      <circle className="poros" r="5" />
    </svg>
  );
}

// Waterfall log-odds: dari titik awal model ke skor akhir pasien, satu langkah per fitur
function AirTerjun({ hasil }) {
  const [wadah, lebar] = useLebar(460);
  const utama = [...hasil.kontribusi].sort((a, b) => Math.abs(b.nilai) - Math.abs(a.nilai));
  const tampil = utama.slice(0, 9);
  const sisa = utama.slice(9).reduce((s, k) => s + k.nilai, 0);
  const langkah = [{ label: "Intercept model", nilai: INTERCEPT, awal: true }, ...tampil, { label: `${utama.length - 9} fitur lain`, nilai: sisa }];
  let kum = 0;
  const baris = langkah.map((l) => {
    const dari = l.awal ? 0 : kum;
    kum = l.awal ? l.nilai : kum + l.nilai;
    return { ...l, dari, ke: kum };
  });
  const semua = baris.flatMap((b) => [b.dari, b.ke]);
  const bawah = Math.min(-3, ...semua) - 0.3;
  const atas = Math.max(3, ...semua) + 0.3;
  const kiriLabel = Math.min(230, lebar * 0.46);
  const x = scaleLinear().domain([bawah, atas]).range([kiriLabel, lebar - 52]);
  const tinggiBaris = 22;
  const atasGrafik = 30;
  const tinggi = atasGrafik + (baris.length + 1) * tinggiBaris + 8;
  const tickP = [0.1, 0.3, 0.5, 0.7, 0.9].filter((p) => logit(p) > bawah && logit(p) < atas);
  const potong = (t) => (t.length > 30 ? `${t.slice(0, 29)}…` : t);

  return (
    <div ref={wadah} className="air-terjun">
      <svg width={lebar} height={tinggi} role="img" aria-label="Kontribusi setiap fitur terhadap skor risiko pasien">
        <text className="sumbu-judul" x={x(0)} y={10} textAnchor="middle">probabilitas</text>
        {tickP.map((p) => (
          <g key={p}>
            <line className={p === 0.5 ? "grid kuat" : "grid"} x1={x(logit(p))} x2={x(logit(p))} y1={atasGrafik - 6} y2={tinggi - 6} />
            <text className="sumbu-teks" x={x(logit(p))} y={atasGrafik - 10} textAnchor="middle">{angka(p, 1)}</text>
          </g>
        ))}
        {baris.map((b, i) => {
          const y = atasGrafik + i * tinggiBaris;
          const kiri = Math.min(x(b.dari), x(b.ke));
          const lebarBatang = Math.max(1.5, Math.abs(x(b.ke) - x(b.dari)));
          const kelas = b.awal ? "awal" : b.nilai >= 0 ? "naik" : "turun";
          return (
            <g key={b.label + i}>
              <text className="baris-label" x={kiriLabel - 8} y={y + 15} textAnchor="end">{potong(b.label)}<title>{b.label}</title></text>
              <rect className={`batang-air ${kelas}`} x={kiri} y={y + 4} width={lebarBatang} height={tinggiBaris - 8} rx="2" />
              {i < baris.length - 1 && <line className="penghubung" x1={x(b.ke)} x2={x(b.ke)} y1={y + tinggiBaris - 4} y2={y + tinggiBaris + 4} />}
              <text className="baris-nilai" x={b.nilai >= 0 || b.awal ? kiri + lebarBatang + 4 : kiri - 4} y={y + 15}
                textAnchor={b.nilai >= 0 || b.awal ? "start" : "end"}>
                {b.awal ? angka(b.nilai) : `${b.nilai >= 0 ? "+" : "−"}${angka(Math.abs(b.nilai))}`}
              </text>
            </g>
          );
        })}
        {(() => {
          const y = atasGrafik + baris.length * tinggiBaris;
          return (
            <g>
              <text className="baris-label kuat" x={kiriLabel - 8} y={y + 15} textAnchor="end">Skor pasien</text>
              <circle className={`titik-akhir zona-${KODE_ZONA[hasil.zona]}`} cx={x(hasil.skor)} cy={y + 11} r="6" />
              <text className="baris-nilai kuat" x={x(hasil.skor) + (hasil.skor > (bawah + atas) / 2 ? -10 : 10)} y={y + 15}
                textAnchor={hasil.skor > (bawah + atas) / 2 ? "end" : "start"}>
                {angka(hasil.skor)} → {angka(sigmoid(hasil.skor))}
              </text>
            </g>
          );
        })()}
      </svg>
    </div>
  );
}

export default function BagianSimulator({ pasien, setPasien, hasil }) {
  const d = pasien.data;
  const ubah = (k, v) => setPasien({ label: "Pasien simulasi", data: { ...d, [k]: v }, dariLabel: pasien.dariLabel ?? pasien.label });
  const prediksiMaks = 220 - d.age;

  return (
    <Bab
      id="simulator"
      eyebrow="Simulasi"
      judul="Simulasi skrining pasien"
      lebar
      tumpuk
      catatan={
        <>
          <p>
            Ubah hasil pemeriksaan untuk melihat perubahan probabilitas. Perhitungannya memakai koefisien Logistic Regression yang sama dengan
            notebook, dan pasien di bagian atas halaman ikut berubah.
          </p>
          <p>
            Grafik kontribusi menunjukkan pengaruh setiap pemeriksaan terhadap skor pasien. Batang merah menaikkan risiko dan batang biru
            menurunkannya. Pasien yang ditampilkan: <strong>{pasien.label}</strong>
            {pasien.dariLabel && pasien.dariLabel !== pasien.label ? ` (diubah dari ${pasien.dariLabel})` : ""}.
          </p>
        </>
      }
    >
      <div className="simulator">
        <form className="lembar" onSubmit={(e) => e.preventDefault()} aria-label="Lembar pemeriksaan pasien">
          <fieldset>
            <legend>Identitas</legend>
            <Geser id="usia" label="Usia" nilai={d.age} min={R.age[0]} max={R.age[1]} satuan="tahun" onChange={(v) => ubah("age", v)} />
            <Segmen id="sex" label="Jenis kelamin" nilai={d.sex} opsi={[[1, "Laki-laki"], [0, "Perempuan"]]} onChange={(v) => ubah("sex", v)} />
          </fieldset>
          <fieldset>
            <legend>Keluhan</legend>
            <Segmen id="cp" label="Tipe nyeri dada" nilai={d.cp} opsi={[0, 1, 2, 3].map((k) => [k, LABEL.cp[k]])} onChange={(v) => ubah("cp", v)} />
            <Segmen id="exang" label="Angina saat olahraga" nilai={d.exang} opsi={[[0, "Tidak"], [1, "Ya"]]} onChange={(v) => ubah("exang", v)} />
          </fieldset>
          <fieldset>
            <legend>Tanda vital dan lab</legend>
            <Geser id="td" label="Tekanan darah istirahat" nilai={d.trestbps} min={R.trestbps[0]} max={R.trestbps[1]} satuan="mm Hg"
              rujukan="Normal di bawah 120 mm Hg" onChange={(v) => ubah("trestbps", v)} />
            <Geser id="kol" label="Kolesterol serum" nilai={d.chol} min={R.chol[0]} max={R.chol[1]} satuan="mg/dl"
              rujukan="Diinginkan di bawah 200 mg/dl" onChange={(v) => ubah("chol", v)} />
            <Segmen id="fbs" label="Gula darah puasa" nilai={d.fbs} opsi={[[0, "≤ 120 mg/dl"], [1, "> 120 mg/dl"]]} onChange={(v) => ubah("fbs", v)} />
          </fieldset>
          <fieldset>
            <legend>EKG dan uji latih jantung</legend>
            <Segmen id="restecg" label="EKG istirahat" nilai={d.restecg} opsi={[1, 0, 2].map((k) => [k, LABEL.restecg[k]])} onChange={(v) => ubah("restecg", v)} />
            <Geser id="hr" label="Detak jantung maksimum" nilai={d.thalach} min={R.thalach[0]} max={R.thalach[1]} satuan="bpm"
              rujukan={`Prediksi maksimum 220 − usia = ${prediksiMaks} bpm (tercapai ${Math.round((d.thalach / prediksiMaks) * 100)}%)`}
              onChange={(v) => ubah("thalach", v)} />
            <Geser id="st" label="Depresi segmen ST (oldpeak)" nilai={d.oldpeak} min={0} max={R.oldpeak[1]} langkah={0.1} satuan="mm"
              rujukan="Nilai 2 mm atau lebih dianggap bermakna" onChange={(v) => ubah("oldpeak", v)} />
            <Segmen id="slope" label="Kemiringan segmen ST" nilai={d.slope} opsi={[2, 1, 0].map((k) => [k, LABEL.slope[k]])} onChange={(v) => ubah("slope", v)} />
          </fieldset>
          <fieldset>
            <legend>Pencitraan</legend>
            <Segmen id="ca" label="Pembuluh menyempit (fluoroskopi)" nilai={d.ca}
              opsi={[[0, "0"], [1, "1"], [2, "2"], [3, "3"], [null, "Belum diperiksa"]]} onChange={(v) => ubah("ca", v)} />
            <Segmen id="thal" label="Tes thalium" nilai={d.thal}
              opsi={[[2, "Normal"], [1, "Fixed defect"], [3, "Reversible defect"], [null, "Belum diperiksa"]]} onChange={(v) => ubah("thal", v)} />
          </fieldset>
        </form>

        <aside className={`hasil zona-${KODE_ZONA[hasil.zona]}`} aria-live="polite">
          <div className="hasil-atas">
            <Dial probabilitas={hasil.probabilitas} zona={hasil.zona} />
            <div className="hasil-angka">
              <span className="hasil-prob">{angka(hasil.probabilitas)}</span>
              <span className="pil-zona">{hasil.zona}</span>
              <span className="hasil-aksi">{hasil.tindakLanjut}</span>
            </div>
          </div>
          <p className="hasil-pemberat">
            <span className="label-kecil">Faktor yang paling menaikkan risiko</span>
            {hasil.pemberat.length ? hasil.pemberat.map((p) => p.label).join(" · ") : "Tidak ada faktor pemberat yang menonjol"}
          </p>
          {(d.ca === null || d.thal === null) && (
            <p className="catatan-kecil">
              Pemeriksaan yang belum dilakukan diisi dengan nilai yang paling sering muncul di data latih (ca = 0, thalium normal).
            </p>
          )}
          <AirTerjun hasil={hasil} />
        </aside>
      </div>
    </Bab>
  );
}
