import { useState } from "react";

const hariIni = () => new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD, waktu lokal

const kg = (angka) =>
  `${Number(angka).toLocaleString("id-ID", { maximumFractionDigits: 2 })} Kg`;

export default function PakanSimpan({ hasil, onSimpan }) {
  const [tanggal, setTanggal] = useState(hariIni);
  const [pesan, setPesan] = useState("");
  const [berhasil, setBerhasil] = useState(false);

  const dipakai = hasil.rows.filter((r) => r.kg > 0);

  function ubahTanggal(value) {
    setTanggal(value);
    setPesan("");
    setBerhasil(false);
  }

  function handleSimpan() {
    const error = onSimpan(tanggal);
    setPesan(error);
    setBerhasil(error === "");
  }

  return (
    <section className="space-y-3 rounded-3xl border border-[#ACC695] p-4">
      <h2 className="text-sm font-semibold text-[#3E7642]">
        Simpan Pakan Hari Ini
      </h2>
      <p className="text-xs text-gray-500">
        Hasil perhitungan dicatat sebagai pakan yang diaduk pada tanggal ini dan
        mengurangi stok.
      </p>
      {dipakai.length > 0 && (
        <p className="text-xs text-black">
          Stok berkurang:{" "}
          {dipakai.map((r) => `${r.nama} ${kg(r.kg)}`).join(", ")}
        </p>
      )}

      <div className="flex flex-wrap items-end gap-3">
        <label className="block">
          <span className="mb-1 block text-xs font-medium text-black">
            Tanggal
          </span>
          <input
            type="date"
            value={tanggal}
            onChange={(e) => ubahTanggal(e.target.value)}
            className="rounded-full border border-[#3E7642] bg-white px-3 py-1.5 text-sm outline-none focus:ring-2 focus:ring-[#ACC695]"
          />
        </label>
        <button
          type="button"
          onClick={handleSimpan}
          disabled={hasil.konsumsiPerHari === 0}
          className="rounded-full bg-[#3E7642] px-6 py-1.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
        >
          Simpan
        </button>
      </div>

      {pesan && <p className="text-xs text-red-600">{pesan}</p>}
      {berhasil && (
        <p className="text-xs text-[#3E7642]">
          Pakan harian tersimpan dan stok sudah dikurangi.
        </p>
      )}
    </section>
  );
}