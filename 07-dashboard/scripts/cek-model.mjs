// Pastikan simulator di browser menghasilkan probabilitas dan zona yang sama dengan notebook.
// Jalankan: npm run cek
import { createServer } from "vite";

const server = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });
try {
  const { default: data } = await server.ssrLoadModule("/src/data.js");
  const { skrining } = await server.ssrLoadModule("/src/lib/model.js");

  let selisihMaks = 0;
  let zonaBeda = 0;
  for (const p of data.pasien_uji) {
    const hasil = skrining(p.data);
    selisihMaks = Math.max(selisihMaks, Math.abs(hasil.probabilitas - p.probabilitas));
    if (hasil.zona !== p.zona) zonaBeda++;
  }
  console.log(`Pasien uji dicek: ${data.pasien_uji.length}`);
  console.log(`Selisih probabilitas terbesar: ${selisihMaks.toExponential(2)} (data JSON dibulatkan 4 desimal)`);
  console.log(`Zona yang berbeda: ${zonaBeda}`);
  if (selisihMaks > 1e-4 || zonaBeda > 0) {
    console.error("GAGAL: simulator tidak sama dengan notebook");
    process.exitCode = 1;
  } else {
    console.log("OK: simulator identik dengan notebook");
  }
} finally {
  await server.close();
}
