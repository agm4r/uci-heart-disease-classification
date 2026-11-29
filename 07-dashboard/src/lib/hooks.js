import { useEffect, useRef, useState } from "react";

// Lebar elemen yang selalu mengikuti ukuran layar, untuk grafik SVG yang responsif
export function useLebar(awal = 800) {
  const ref = useRef(null);
  const [lebar, setLebar] = useState(awal);
  useEffect(() => {
    if (!ref.current) return undefined;
    const ro = new ResizeObserver(([e]) => setLebar(Math.max(280, Math.round(e.contentRect.width))));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, lebar];
}

export function useGerakDikurangi() {
  const query = "(prefers-reduced-motion: reduce)";
  const [kurangi, setKurangi] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const ubah = (e) => setKurangi(e.matches);
    mq.addEventListener("change", ubah);
    return () => mq.removeEventListener("change", ubah);
  }, []);
  return kurangi;
}

// Mode tampilan: "sistem" tidak memasang atribut, "terang"/"gelap" memasang data-theme di <html>
export function useModeTampilan() {
  const [mode, setMode] = useState(() => {
    const dariUrl = new URLSearchParams(window.location.search).get("tema");
    return ["terang", "gelap"].includes(dariUrl) ? dariUrl : "sistem";
  });
  useEffect(() => {
    const akar = document.documentElement;
    if (mode === "sistem") akar.removeAttribute("data-theme");
    else akar.setAttribute("data-theme", mode === "gelap" ? "dark" : "light");
  }, [mode]);
  return [mode, setMode];
}

// Membaca token warna CSS (untuk canvas yang tidak bisa memakai var())
export function bacaToken(el, nama) {
  return getComputedStyle(el).getPropertyValue(nama).trim();
}
