import { BAHAN_PAKAN } from "./stok_pakan";

// Satu catatan = pakan yang diaduk dan diberikan dalam satu hari
// (total seluruh peternakan). Hanya bahan yang terpakai (> 0) yang disimpan.
// { id, tanggal: "YYYY-MM-DD", bahan: { Jagung: 8.5, Konsentrat: 5.78, Dedak: 2.72 } }
// Data dummy, nanti diganti data dari backend.
export const pakanHarianAwal = [
  {
    id: 1,
    tanggal: "2026-11-27",
    bahan: { Jagung: 8.5, Konsentrat: 5.78, Dedak: 2.72 },
  },
  {
    id: 2,
    tanggal: "2026-11-28",
    bahan: { Jagung: 8.5, Konsentrat: 5.78, Dedak: 2.72 },
  },
];

// form.bahan berisi string dari input, mis. { Jagung: "8.5", Konsentrat: "", Dedak: "" }.
// stokTersedia = stok SEBELUM catatan ini. Saat mengedit, hitung stok tanpa
// catatan yang sedang diedit, supaya jumlah lamanya tidak dihitung dua kali.
// Mengembalikan objek error. Objek kosong berarti data valid.
export function validasiPakanHarian(form, daftar, stokTersedia, idEdit = null) {
  const errors = {};

  if (!form.tanggal) {
    errors.tanggal = "Tanggal wajib diisi";
  } else if (
    daftar.some((catatan) => catatan.tanggal === form.tanggal && catatan.id !== idEdit)
  ) {
    errors.tanggal = "Pakan tanggal ini sudah dicatat, gunakan Edit";
  }

  const jumlah = BAHAN_PAKAN.map((nama) => [
    nama,
    Number(form.bahan?.[nama]) || 0,
  ]);

  if (jumlah.some(([, kg]) => kg < 0)) {
    errors.bahan = "Berat bahan tidak boleh negatif";
  } else if (jumlah.every(([, kg]) => kg === 0)) {
    errors.bahan = "Isi berat minimal satu bahan";
  } else {
    const kurang = jumlah
      .filter(([nama, kg]) => kg > (stokTersedia[nama] ?? 0) + 1e-9)
      .map(([nama]) => `${nama} (tersedia ${stokTersedia[nama] ?? 0} Kg)`);
    if (kurang.length > 0) {
      errors.stok = `Stok tidak cukup: ${kurang.join(", ")}`;
    }
  }

  return errors;
}

// Mengubah isi form (string) menjadi catatan yang rapi. Bahan kosong dibuang.
export function buatPakanHarian(form, id) {
  const bahan = {};
  BAHAN_PAKAN.forEach((nama) => {
    const kg = Number(form.bahan?.[nama]) || 0;
    if (kg > 0) bahan[nama] = kg;
  });
  return { id, tanggal: form.tanggal, bahan };
}

export function buatIdPakanHarian(daftar) {
  if (daftar.length === 0) return 1;
  return Math.max(...daftar.map((catatan) => catatan.id)) + 1;
}

export function urutkanPakanHarian(daftar) {
  return [...daftar].sort(
    (a, b) => b.tanggal.localeCompare(a.tanggal) || b.id - a.id,
  );
}