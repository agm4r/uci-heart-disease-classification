import { createContext, useContext } from "react";

// Warna sudah divalidasi dengan validator palet (kontras dan buta warna) untuk masing-masing mode.
// Warna model sama dengan grafik notebook. Warna kelas memakai biru-merah karena pasangan
// hijau-merah gagal uji deuteranopia.
export const PALET = {
  terang: {
    model: { SVM: "#2F6DB5", KNN: "#C46F1A", "Logistic Regression": "#7A5BA6" },
    sehat: "#2A7FB8",
    sakit: "#C44E52",
    zona: { "Risiko rendah": "#2E8B6E", "Risiko sedang": "#B7791F", "Risiko tinggi": "#B3263A" },
    zonaLatar: { "Risiko rendah": "rgba(46,139,110,0.10)", "Risiko sedang": "rgba(217,154,43,0.14)", "Risiko tinggi": "rgba(179,38,58,0.10)" },
    teks: "#1F2430",
    teksLemah: "#5B6472",
    grid: "#E5E7EB",
    sumbu: "#9CA3AF",
    netral: "#5B6770",
  },
  gelap: {
    model: { SVM: "#5B93D6", KNN: "#D9893A", "Logistic Regression": "#9C80C8" },
    sehat: "#4F9FD6",
    sakit: "#E0666B",
    zona: { "Risiko rendah": "#4FB08F", "Risiko sedang": "#E0A84A", "Risiko tinggi": "#E0666B" },
    zonaLatar: { "Risiko rendah": "rgba(79,176,143,0.14)", "Risiko sedang": "rgba(224,168,74,0.16)", "Risiko tinggi": "rgba(224,102,107,0.14)" },
    teks: "#E6E8EC",
    teksLemah: "#A3AAB6",
    grid: "#2A303B",
    sumbu: "#6B7280",
    netral: "#9AA5B1",
  },
};

export const TemaContext = createContext(PALET.terang);
export const useTema = () => useContext(TemaContext);
