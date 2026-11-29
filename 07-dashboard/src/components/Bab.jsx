// Satu bagian dashboard: penjelasan di kiri (menempel saat digulir), grafik di kanan
export default function Bab({ id, eyebrow, judul, children, catatan, lebar = false, tumpuk = false }) {
  return (
    <section className={`bab ${lebar ? "bab-lebar" : ""} ${tumpuk ? "bab-tumpuk" : ""}`} id={id} aria-labelledby={`${id}-judul`}>
      <div className="bab-catatan">
        <p className="label-kecil">{eyebrow}</p>
        <h2 id={`${id}-judul`}>{judul}</h2>
        {catatan}
      </div>
      <div className="bab-visual">{children}</div>
    </section>
  );
}

// Tooltip yang mengikuti posisi kursor di dalam wadah ber-position relative
export function Tooltip({ posisi, children }) {
  if (!posisi) return null;
  const kiri = posisi.x > posisi.lebar - 240;
  return (
    <div
      className="tooltip"
      style={{ left: kiri ? undefined : posisi.x + 14, right: kiri ? posisi.lebar - posisi.x + 14 : undefined, top: posisi.y + 14 }}
      role="status"
    >
      {children}
    </div>
  );
}

export function Pilihan({ opsi, nilai, onChange, label }) {
  return (
    <div className="pilihan" role="radiogroup" aria-label={label}>
      {opsi.map((o) => (
        <button key={String(o.nilai)} type="button" role="radio" aria-checked={nilai === o.nilai} onClick={() => onChange(o.nilai)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
