// Wadah kartu standar: judul, keterangan singkat, aksi di kanan atas, lalu isi.
export default function Kartu({ judul, keterangan, aksi, children, className = "" }) {
  return (
    <section className={`kartu ${className}`}>
      <header className="kartu-kepala">
        <div>
          <h2>{judul}</h2>
          {keterangan && <p className="keterangan">{keterangan}</p>}
        </div>
        {aksi && <div className="kartu-aksi">{aksi}</div>}
      </header>
      {children}
    </section>
  );
}

// Tombol pilihan segmented, dipakai untuk mengganti tampilan grafik
export function Pilihan({ opsi, nilai, onChange, label }) {
  return (
    <div className="pilihan" role="radiogroup" aria-label={label}>
      {opsi.map((o) => (
        <button
          key={o.nilai}
          type="button"
          role="radio"
          aria-checked={nilai === o.nilai}
          className={nilai === o.nilai ? "aktif" : ""}
          onClick={() => onChange(o.nilai)}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

// Tooltip Recharts dengan gaya dashboard
export function KotakTooltip({ judul, baris }) {
  return (
    <div className="tooltip">
      {judul && <div className="tooltip-judul">{judul}</div>}
      {baris.map(([warna, label, nilai]) => (
        <div className="tooltip-baris" key={label}>
          {warna && <span className="titik" style={{ background: warna }} />}
          <span className="tooltip-label">{label}</span>
          <span className="tooltip-nilai">{nilai}</span>
        </div>
      ))}
    </div>
  );
}
