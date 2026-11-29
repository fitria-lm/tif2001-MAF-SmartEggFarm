import { useMemo } from "react";
import { BAHAN_PAKAN } from "../utils/stok_pakan";
import { urutkanPakanHarian } from "../utils/pakan_harian";

const formatTanggal = (iso) =>
  new Date(iso).toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

const formatKg = (angka) =>
  `${Number(angka).toLocaleString("id-ID", { maximumFractionDigits: 2 })} Kg`;

const totalCatatan = (catatan) =>
  BAHAN_PAKAN.reduce((jumlah, nama) => jumlah + (catatan.bahan[nama] ?? 0), 0);

export default function RiwayatPakanHarian({ daftar, onHapus }) {
  const data = useMemo(() => urutkanPakanHarian(daftar), [daftar]);

  function handleHapus(catatan) {
    const pesan = `Hapus catatan pakan tanggal ${formatTanggal(catatan.tanggal)}? Stok akan dikembalikan.`;
    if (!window.confirm(pesan)) return;
    onHapus(catatan);
  }

  return (
    <section className="rounded-3xl border border-[#ACC695] bg-white p-4">
      <h2 className="text-sm font-semibold text-[#3E7642]">
        Riwayat Pakan Harian
      </h2>

      <div className="mt-3 overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-[#ACC695]/30 text-left text-primary">
            <tr>
              <th className="rounded-l-2xl px-4 py-3">Tanggal</th>
              {BAHAN_PAKAN.map((nama) => (
                <th key={nama} className="px-4 py-3">
                  {nama}
                </th>
              ))}
              <th className="px-4 py-3">Total</th>
              <th className="rounded-r-2xl px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {data.length === 0 && (
              <tr>
                <td
                  colSpan={BAHAN_PAKAN.length + 3}
                  className="px-4 py-6 text-center text-gray-500"
                >
                  Belum ada pakan harian yang disimpan.
                </td>
              </tr>
            )}
            {data.map((catatan) => (
              <tr key={catatan.id} className="border-t border-gray-100">
                <td className="px-4 py-3">{formatTanggal(catatan.tanggal)}</td>
                {BAHAN_PAKAN.map((nama) => (
                  <td key={nama} className="px-4 py-3">
                    {formatKg(catatan.bahan[nama] ?? 0)}
                  </td>
                ))}
                <td className="px-4 py-3 font-semibold">
                  {formatKg(totalCatatan(catatan))}
                </td>
                <td className="px-4 py-3">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleHapus(catatan)}
                      className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-600"
                    >
                      Hapus
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}