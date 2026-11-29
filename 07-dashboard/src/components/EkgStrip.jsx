import { useEffect, useRef } from "react";
import { tegangan } from "../lib/ekg.js";
import { bacaToken, useGerakDikurangi } from "../lib/hooks.js";

const PX_PER_MM = 5; // 1 mm kertas EKG = 5 px layar
const PX_PER_DETIK = 25 * PX_PER_MM; // 25 mm/detik
const PX_PER_MV = 10 * PX_PER_MM; // 10 mm/mV

// Strip EKG di atas kertas milimeter. Bergerak seperti monitor, diam bila pengguna memilih gerak dikurangi.
export default function EkgStrip({ hr, st, slope, tinggi = 270 }) {
  const kanvas = useRef(null);
  const nilai = useRef({ hr, st, slope });
  const gambarUlang = useRef(null);
  const diam = useGerakDikurangi();
  nilai.current = { hr, st, slope };

  useEffect(() => {
    const el = kanvas.current;
    const ctx = el.getContext("2d");
    let warna = {};
    let lebar = 0;
    let frame = 0;
    let id = 0;
    const mulai = performance.now();

    const ukur = () => {
      const dpr = window.devicePixelRatio || 1;
      lebar = el.clientWidth;
      el.width = Math.round(lebar * dpr);
      el.height = Math.round(tinggi * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const bacaWarna = () => {
      warna = {
        kertas: bacaToken(el, "--kertas-ekg"),
        minor: bacaToken(el, "--ekg-minor"),
        mayor: bacaToken(el, "--ekg-mayor"),
        jejak: bacaToken(el, "--ekg-jejak"),
        label: bacaToken(el, "--tinta-2"),
      };
    };

    const gambar = (detik) => {
      if (frame % 30 === 0) bacaWarna();
      frame += 1;
      const { hr: h, st: s, slope: sl } = nilai.current;
      ctx.fillStyle = warna.kertas;
      ctx.fillRect(0, 0, lebar, tinggi);
      // grid 1 mm dan 5 mm
      for (const [jarak, warnaGaris] of [[PX_PER_MM, warna.minor], [PX_PER_MM * 5, warna.mayor]]) {
        ctx.beginPath();
        ctx.strokeStyle = warnaGaris;
        ctx.lineWidth = 1;
        for (let x = 0.5; x < lebar; x += jarak) { ctx.moveTo(x, 0); ctx.lineTo(x, tinggi); }
        for (let y = 0.5; y < tinggi; y += jarak) { ctx.moveTo(0, y); ctx.lineTo(lebar, y); }
        ctx.stroke();
      }
      const dasar = Math.round(tinggi * 0.6);
      ctx.strokeStyle = warna.jejak;
      ctx.lineWidth = 1.8;
      ctx.lineJoin = "round";
      // pulsa kalibrasi 1 mV selebar 0,2 detik
      ctx.beginPath();
      ctx.moveTo(4, dasar);
      ctx.lineTo(12, dasar);
      ctx.lineTo(12, dasar - PX_PER_MV);
      ctx.lineTo(12 + 0.2 * PX_PER_DETIK, dasar - PX_PER_MV);
      ctx.lineTo(12 + 0.2 * PX_PER_DETIK, dasar);
      ctx.lineTo(40, dasar);
      ctx.stroke();
      // jejak EKG, data terbaru di sisi kanan
      ctx.beginPath();
      for (let x = 40; x <= lebar; x += 1) {
        const t = detik - (lebar - x) / PX_PER_DETIK;
        const y = dasar - tegangan(t, h, s, sl) * PX_PER_MV;
        if (x === 40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.fillStyle = warna.label;
      ctx.font = "500 11px Poppins, 'Segoe UI', sans-serif";
      ctx.fillText("Sadapan II · 25 mm/s · 10 mm/mV", 46, 18);
    };

    const loop = (sekarang) => {
      gambar((sekarang - mulai) / 1000);
      if (!diam) id = requestAnimationFrame(loop);
    };
    gambarUlang.current = () => gambar(3.2);
    ukur();
    bacaWarna();
    if (diam) gambar(3.2);
    else id = requestAnimationFrame(loop);
    const ro = new ResizeObserver(() => { ukur(); if (diam) gambar(3.2); });
    ro.observe(el);
    return () => { cancelAnimationFrame(id); ro.disconnect(); };
  }, [diam, tinggi]);

  // Saat diam, gambar ulang ketika nilai pasien berubah
  useEffect(() => {
    if (diam) gambarUlang.current?.();
  }, [diam, hr, st, slope]);

  return (
    <canvas
      ref={kanvas}
      className="ekg-kanvas"
      style={{ height: tinggi }}
      role="img"
      aria-label={`Ilustrasi EKG sadapan II saat puncak uji latih: detak ${Math.round(hr)} per menit, depresi ST ${st} mm`}
    />
  );
}
