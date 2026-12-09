import { useMemo, useState } from "react";
import PakanInput from "../../components/pakan_input";
import PakanHasil from "../../components/pakan_hasil";
import PakanSimpan from "../../components/pakan_simpan";
import RiwayatPakanHarian from "../../components/riwayat_pakan_harian";
import { hitungPakan } from "../../utils/hitung_pakan";
import { BAHAN_PAKAN } from "../../utils/stok_pakan";
import {
  buatIdPakanHarian,
  buatPakanHarian,
  validasiPakanHarian,
} from "../../utils/pakan_harian";
import { useStok } from "../../context/stok_context";

// Bahan dikunci sesuai BAHAN_PAKAN (Jagung, Konsentrat, Dedak)
const formAwal = () => ({
  kebutuhanGram: "",
  jumlahAyam: "",
  bahan: BAHAN_PAKAN.map((nama) => ({
    id: nama,
    nama,
    persen: "",
    harga: "",
  })),
});

export default function KalkulatorPakan() {
  const [form, setForm] = useState(formAwal);
  const { pakanHarian, setPakanHarian, stokTersedia } = useStok();

  // Dihitung ulang otomatis setiap form berubah (real-time)
  const hasil = useMemo(() => hitungPakan(form), [form]);

  const ubahField = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const ubahBahan = (id, field, value) =>
    setForm((prev) => ({
      ...prev,
      bahan: prev.bahan.map((b) => (b.id === id ? { ...b, [field]: value } : b)),
    }));

  // Mengembalikan pesan error, atau "" bila berhasil disimpan
  function simpanPakan(tanggal) {
    if (!hasil.persenValid) {
      return "Total persentase harus 100% sebelum disimpan.";
    }

    const catatan = {
      tanggal,
      bahan: Object.fromEntries(
        hasil.rows.map((r) => [r.nama, String(Math.round(r.kg * 100) / 100)]),
      ),
    };

    const errors = validasiPakanHarian(catatan, pakanHarian, stokTersedia);
    const pesan = Object.values(errors)[0];
    if (pesan) return pesan;

    setPakanHarian((prev) => [
      ...prev,
      buatPakanHarian(catatan, buatIdPakanHarian(prev)),
    ]);
    return "";
  }

  const hapusPakan = (catatan) =>
    setPakanHarian((prev) => prev.filter((c) => c.id !== catatan.id));

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-[minmax(280px,380px)_1fr] md:items-start">
        <PakanInput
          form={form}
          totalPersen={hasil.totalPersen}
          persenValid={hasil.persenValid}
          onField={ubahField}
          onBahan={ubahBahan}
          onReset={() => setForm(formAwal())}
        />
        <div className="space-y-4">
          <PakanHasil hasil={hasil} />
          <PakanSimpan hasil={hasil} onSimpan={simpanPakan} />
        </div>
      </div>

      <RiwayatPakanHarian daftar={pakanHarian} onHapus={hapusPakan} />
    </div>
  );
}