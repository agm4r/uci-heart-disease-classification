import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

// Angka yang bergulir halus ke nilai barunya (langsung berubah bila pengguna memilih gerak dikurangi)
export default function Angka({ nilai, format = (v) => Math.round(v), durasi = 0.6 }) {
  const kurangi = useReducedMotion();
  const [tampil, setTampil] = useState(nilai);
  const sebelumnya = useRef(nilai);

  useEffect(() => {
    if (kurangi) {
      setTampil(nilai);
      sebelumnya.current = nilai;
      return undefined;
    }
    const kontrol = animate(sebelumnya.current, nilai, {
      duration: durasi,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => {
        sebelumnya.current = v;
        setTampil(v);
      },
    });
    return () => kontrol.stop();
  }, [nilai, kurangi, durasi]);

  return <span className="angka-animasi">{format(tampil)}</span>;
}
