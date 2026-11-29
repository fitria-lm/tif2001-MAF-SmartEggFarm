import { useMemo, useState } from "react";
import { StokContext } from "./stok_context";
import { usePengeluaran } from "./pengeluaran_context";
import {
  hitungStokTersedia,
  pengeluaranKeStokMasuk,
} from "../utils/stok_pakan";
import { transaksiAwal } from "../utils/penjualan_lainnya";
import { pakanHarianAwal } from "../utils/pakan_harian";

// Stok masuk diturunkan dari pengeluaran kategori Pakan (Operasional > Pengeluaran).
// Yang disimpan di sini: transaksi penjualan dan catatan pakan harian.
// Stok tersedia = pembelian - terjual - dipakai (pakan harian).
// Nanti bagian ini diganti dengan data dari backend.
export default function StokProvider({ children }) {
  const { daftar } = usePengeluaran();
  const [transaksi, setTransaksi] = useState(transaksiAwal);
  const [pakanHarian, setPakanHarian] = useState(pakanHarianAwal);

  const stokMasuk = useMemo(() => pengeluaranKeStokMasuk(daftar), [daftar]);

  const stokTersedia = useMemo(
    () => hitungStokTersedia(stokMasuk, transaksi, pakanHarian),
    [stokMasuk, transaksi, pakanHarian],
  );

  const value = useMemo(
    () => ({
      stokMasuk,
      transaksi,
      setTransaksi,
      pakanHarian,
      setPakanHarian,
      stokTersedia,
    }),
    [stokMasuk, transaksi, pakanHarian, stokTersedia],
  );

  return <StokContext.Provider value={value}>{children}</StokContext.Provider>;
}