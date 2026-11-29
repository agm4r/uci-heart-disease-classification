import { motion } from "motion/react";

// Satu bagian dashboard: penjelasan di kiri, grafik di kanan. Muncul halus saat digulir ke layar.
export default function Bab({ id, label, judul, children, catatan }) {
  return (
    <section className="bab" id={id} aria-labelledby={`${id}-judul`}>
      <motion.div className="bab-catatan" initial={{ opacity: 0.4, y: 14 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.45 }}>
        <p className="label-kecil">{label}</p>
        <h2 id={`${id}-judul`}>{judul}</h2>
        {catatan}
      </motion.div>
      <motion.div className="bab-visual" initial={{ opacity: 0.4, y: 22 }} whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }} transition={{ duration: 0.5, delay: 0.06 }}>
        {children}
      </motion.div>
    </section>
  );
}

// Tooltip yang mengikuti posisi titik di dalam wadah ber-position relative
export function Tooltip({ posisi, children }) {
  if (!posisi) return null;
  const kiri = posisi.x > posisi.lebar - 240;
  return (
    <motion.div
      className="tooltip"
      initial={{ opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.12 }}
      style={{ left: kiri ? undefined : posisi.x + 14, right: kiri ? posisi.lebar - posisi.x + 14 : undefined, top: posisi.y + 14 }}
      role="status"
    >
      {children}
    </motion.div>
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
