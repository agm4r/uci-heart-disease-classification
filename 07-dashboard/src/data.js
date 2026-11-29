// Semua angka dashboard berasal dari notebook (bagian 5.11). Jalankan ulang notebook
// kalau model berubah, lalu muat ulang dashboard. File ini tidak boleh diedit manual.
import data from "../../05-output/dashboard-data.json";

export default data;

export const MODEL_TERPILIH = data.model.find((m) => m.nama === data.model_terpilih);
