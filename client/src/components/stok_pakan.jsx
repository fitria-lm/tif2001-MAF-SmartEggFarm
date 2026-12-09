import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  BAHAN_PAKAN,
  BATAS_MENIPIS_AWAL,
  statusStok,
} from "../utils/stok_pakan";
import { isPakan, urutkanTerbaru } from "../utils/pengeluaran";
import { useStok } from "../context/stok_context";
import { usePengeluaran } from "../context/pengeluaran_context";

const GAYA_STATUS = {
  aman: { label: "Aman", kelas: "bg-[#ACC695]/40 text-primary" },
  menipis: { label: "Menipis", kelas: "bg-[#CD7E23]/20 text-[#CD7E23]" },
  habis: { label: "Habis", kelas: "bg-red-100 text-red-600" },
};

const formatTanggal = (iso) =>
  new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatKg = (angka) => `${Number(angka).toLocaleString("id-ID")} Kg`;

export default function StokPakan() {
  // Stok tersedia = pembelian pakan (Pengeluaran) dikurangi penjualan
  const { stokTersedia: stok } = useStok();
  const { daftar } = usePengeluaran();
  const [batas, setBatas] = useState(BATAS_MENIPIS_AWAL);

  const pembelian = useMemo(
    () => urutkanTerbaru(daftar.filter((item) => isPakan(item.kategori))),
    [daftar],
  );

  const bahanBermasalah = BAHAN_PAKAN.filter(
    (nama) => statusStok(stok[nama], batas) !== "aman",
  );

  return (
    <div className="space-y-6">
      {bahanBermasalah.length > 0 && (
        <div className="rounded-2xl border border-[#CD7E23] bg-[#CD7E23]/10 px-4 py-3 text-sm text-[#CD7E23]">
          Perhatian: stok {bahanBermasalah.join(", ")} menipis atau habis.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {BAHAN_PAKAN.map((nama) => {
          const gaya = GAYA_STATUS[statusStok(stok[nama], batas)];
          return (
            <div
              key={nama}
              className="rounded-3xl border border-[#ACC695] bg-white p-5"
            >
              <p className="text-sm text-gray-500">{nama}</p>
              <p className="mt-1 text-2xl font-bold text-primary">
                {formatKg(stok[nama])}
              </p>
              <span
                className={`mt-3 inline-block rounded-full px-3 py-1 text-xs font-semibold ${gaya.kelas}`}
              >
                {gaya.label}
              </span>
            </div>
          );
        })}
      </div>

      <div className="rounded-3xl border border-[#ACC695] bg-white p-5">
        <label
          htmlFor="batas-menipis"
          className="block text-sm font-medium text-black"
        >
          Batas stok menipis (Kg)
        </label>
        <input
          id="batas-menipis"
          type="number"
          min="0"
          value={batas}
          onChange={(e) => setBatas(e.target.value)}
          className="mt-2 w-full max-w-xs rounded-full border border-primary px-4 py-2 outline-none"
        />
        <p className="mt-2 text-xs text-gray-500">
          Bahan dengan stok di bawah angka ini ditandai "Menipis". Berlaku untuk
          semua bahan.
        </p>
      </div>

      <div className="rounded-3xl border border-[#ACC695] bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold text-primary">
            Riwayat Pembelian Pakan
          </h2>
          <Link
            to="/operasional/pengeluaran"
            className="rounded-full border border-primary px-4 py-1 text-xs font-semibold text-primary"
          >
            Input di Pengeluaran
          </Link>
        </div>
        <p className="mt-1 text-xs text-gray-500">
          Data stok masuk diambil dari Operasional &gt; Pengeluaran dengan
          kategori Pakan. Untuk menambah, mengubah, atau menghapus, lakukan di
          halaman Pengeluaran.
        </p>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[520px] text-sm">
            <thead className="bg-[#ACC695]/30 text-left text-primary">
              <tr>
                <th className="rounded-l-2xl px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Jenis Bahan</th>
                <th className="px-4 py-3">Jumlah</th>
                <th className="rounded-r-2xl px-4 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody>
              {pembelian.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-6 text-center text-gray-500">
                    Belum ada pembelian pakan.
                  </td>
                </tr>
              )}
              {pembelian.map((item) => (
                <tr key={item.id} className="border-t border-gray-100">
                  <td className="px-4 py-3">{formatTanggal(item.tanggal)}</td>
                  <td className="px-4 py-3">{item.bahan}</td>
                  <td className="px-4 py-3">{formatKg(item.jumlahKg)}</td>
                  <td className="px-4 py-3">{item.keterangan}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}