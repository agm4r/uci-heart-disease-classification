// Format angka gaya Indonesia (koma desimal), sama seperti notebook dan laporan.

export function angka(nilai, desimal = 2) {
  if (nilai === null || nilai === undefined || Number.isNaN(nilai)) return "–";
  return nilai.toLocaleString("id-ID", { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
}

export function persen(proporsi, desimal = 0) {
  return `${angka(proporsi * 100, desimal)}%`;
}
