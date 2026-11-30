import { useState } from "react";
import StatCard from "../../components/stat_card";
import AkunForm from "../../components/akun_form";
import AkunTable from "../../components/akun_table";
import {
  akunAwal,
  AKUN_LOGIN_DUMMY,
  labelRole,
  buatIdAkun,
  jumlahPerRole,
  cekHapusAkun,
} from "../../utils/akun";

export default function PendaftaranAkun() {
  const [daftar, setDaftar] = useState(akunAwal);
  const [dataEdit, setDataEdit] = useState(null);
  const [pesan, setPesan] = useState("");

  // Simulasi: akun yang sedang login diambil dari daftar supaya ikut berubah
  // jika role-nya diedit. Nanti diganti dengan data dari proses login.
  const akunLogin = daftar.find((a) => a.id === AKUN_LOGIN_DUMMY.id) ?? null;

  const perRole = jumlahPerRole(daftar);

  // Password sengaja tidak diterima di sini (argumen kedua dari form diabaikan).
  // Nanti backend yang menerima password dan menyimpannya sebagai hash bcrypt.
  function handleSimpan(akun) {
    if (akun.id) {
      setDaftar((prev) => prev.map((a) => (a.id === akun.id ? akun : a)));
      setDataEdit(null);
      setPesan(`Akun "${akun.username}" berhasil diperbarui.`);
    } else {
      setDaftar((prev) => [...prev, { ...akun, id: buatIdAkun(prev) }]);
      setPesan(`Akun "${akun.username}" berhasil didaftarkan.`);
    }
  }

  function handleEdit(row) {
    setPesan("");
    setDataEdit(row);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleHapus(row) {
    // Aturan dicek lagi di sini, tidak hanya mengandalkan tombol yang nonaktif.
    const tolak = cekHapusAkun(row, daftar, akunLogin);
    if (tolak) {
      window.alert(tolak);
      return;
    }
    if (!window.confirm(`Hapus akun "${row.username}" (${row.nama})?`)) return;

    setDaftar((prev) => prev.filter((a) => a.id !== row.id));
    if (dataEdit?.id === row.id) setDataEdit(null);
    setPesan(`Akun "${row.username}" berhasil dihapus.`);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-primary">Pendaftaran Akun</h1>

      <div className="grid gap-4 sm:grid-cols-2">
        <StatCard
          label="Total Akun"
          sublabel={`Owner ${perRole.owner} · Kasir ${perRole.kasir} · ABK ${perRole.abk}`}
          value={String(daftar.length)}
        />
        <StatCard
          label="Login Sebagai (Simulasi)"
          sublabel={akunLogin ? labelRole(akunLogin.role) : "-"}
          value={akunLogin ? akunLogin.nama : "-"}
          color="orange"
        />
      </div>

      {pesan && (
        <p
          role="status"
          className="rounded-2xl border border-[#ACC695] bg-[#ACC695]/30 px-4 py-2 text-sm font-medium text-primary"
        >
          {pesan}
        </p>
      )}

      <AkunForm
        key={dataEdit ? `edit-${dataEdit.id}` : "baru"}
        dataEdit={dataEdit}
        daftar={daftar}
        onSimpan={handleSimpan}
        onBatal={() => setDataEdit(null)}
      />

      <section className="rounded-3xl border border-[#ACC695] bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold text-primary">Daftar Akun</h2>
        <AkunTable
          data={daftar}
          akunLogin={akunLogin}
          onEdit={handleEdit}
          onDelete={handleHapus}
        />
      </section>
    </div>
  );
}