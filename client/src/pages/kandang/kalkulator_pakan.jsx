import { useMemo, useState } from "react";
import PakanInput from "../../components/pakan_input";
import PakanHasil from "../../components/pakan_hasil";
import { hitungPakan } from "../../utils/hitung_pakan";
import { BAHAN_PAKAN } from "../../utils/stok_pakan";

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

  // Dihitung ulang otomatis setiap form berubah (real-time)
  const hasil = useMemo(() => hitungPakan(form), [form]);

  const ubahField = (field, value) =>
    setForm((prev) => ({ ...prev, [field]: value }));

  const ubahBahan = (id, field, value) =>
    setForm((prev) => ({
      ...prev,
      bahan: prev.bahan.map((b) => (b.id === id ? { ...b, [field]: value } : b)),
    }));

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(280px,380px)_1fr] md:items-start">
      <PakanInput
        form={form}
        totalPersen={hasil.totalPersen}
        persenValid={hasil.persenValid}
        onField={ubahField}
        onBahan={ubahBahan}
        onReset={() => setForm(formAwal())}
      />
      <PakanHasil hasil={hasil} />
    </div>
  );
}