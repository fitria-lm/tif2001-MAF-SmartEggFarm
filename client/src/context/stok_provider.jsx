import { useMemo, useState } from "react";
import { StokContext } from "./stok_context";
import { usePengeluaran } from "./pengeluaran_context";
import {
  hitungStokTersedia,
  pengeluaranKeStokMasuk,
} from "../utils/stok_pakan";
import { transaksiAwal } from "../utils/penjualan_lainnya";

// Stok masuk tidak lagi disimpan sendiri: diturunkan dari pengeluaran
// kategori Pakan (Operasional > Pengeluaran). Yang disimpan di sini hanya
// transaksi penjualan. Nanti bagian ini diganti dengan data dari backend.
export default function StokProvider({ children }) {
  const { daftar } = usePengeluaran();
  const [transaksi, setTransaksi] = useState(transaksiAwal);

  const stokMasuk = useMemo(() => pengeluaranKeStokMasuk(daftar), [daftar]);

  const stokTersedia = useMemo(
    () => hitungStokTersedia(stokMasuk, transaksi),
    [stokMasuk, transaksi],
  );

  const value = useMemo(
    () => ({ stokMasuk, transaksi, setTransaksi, stokTersedia }),
    [stokMasuk, transaksi, stokTersedia],
  );

  return <StokContext.Provider value={value}>{children}</StokContext.Provider>;
}