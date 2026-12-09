import { useState } from "react";
import {
  ROLE,
  BATAS,
  validasiAkun,
  buatAkun,
  cekUbahRole,
} from "../utils/akun";

// Role bawaan sengaja yang paling rendah, supaya akun Owner tidak terbuat tanpa sengaja.
const ROLE_DEFAULT = "abk";

const inputClass =
  "w-full rounded-2xl border border-[#ACC695] px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary";

export default function AkunForm({ dataEdit, daftar, onSimpan, onBatal }) {
  const modeEdit = Boolean(dataEdit);

  const [nama, setNama] = useState(dataEdit?.nama ?? "");
  const [username, setUsername] = useState(dataEdit?.username ?? "");
  const [password, setPassword] = useState("");
  const [konfirmasi, setKonfirmasi] = useState("");
  const [role, setRole] = useState(dataEdit?.role ?? ROLE_DEFAULT);
  const [error, setError] = useState({});

  function handleSubmit(e) {
    e.preventDefault();
    const form = { nama, username, password, konfirmasi, role };

    const err = validasiAkun(form, { daftar, idEdit: dataEdit?.id ?? null });
    if (modeEdit && !err.role) {
      const tolak = cekUbahRole(dataEdit, role, daftar);
      if (tolak) err.role = tolak;
    }

    setError(err);
    if (Object.keys(err).length > 0) return;

    // Password dikirim terpisah dari data akun. Di edit, string kosong berarti tidak diubah.
    onSimpan(buatAkun(form, dataEdit?.id), password);

    if (!modeEdit) {
      setNama("");
      setUsername("");
      setPassword("");
      setKonfirmasi("");
      setRole(ROLE_DEFAULT);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-3xl border border-[#ACC695] bg-white p-6"
    >
      <h2 className="mb-4 text-lg font-semibold text-primary">
        {modeEdit ? `Edit Akun: ${dataEdit.username}` : "Daftarkan Akun Baru"}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-sm font-medium">Nama</label>
          <input
            type="text"
            value={nama}
            maxLength={BATAS.nama}
            onChange={(e) => setNama(e.target.value)}
            className={inputClass}
          />
          {error.nama && (
            <p className="mt-1 text-xs text-red-600">{error.nama}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">Username</label>
          <input
            type="text"
            value={username}
            maxLength={BATAS.username}
            autoComplete="off"
            onChange={(e) => setUsername(e.target.value)}
            className={inputClass}
          />
          {error.username && (
            <p className="mt-1 text-xs text-red-600">{error.username}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            {modeEdit ? "Password Baru" : "Password"}
          </label>
          <input
            type="password"
            value={password}
            maxLength={BATAS.passwordMax}
            autoComplete="new-password"
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          {modeEdit && !error.password && (
            <p className="mt-1 text-xs text-gray-500">
              Kosongkan jika password tidak ingin diubah.
            </p>
          )}
          {error.password && (
            <p className="mt-1 text-xs text-red-600">{error.password}</p>
          )}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium">
            Konfirmasi Password
          </label>
          <input
            type="password"
            value={konfirmasi}
            maxLength={BATAS.passwordMax}
            autoComplete="new-password"
            onChange={(e) => setKonfirmasi(e.target.value)}
            className={inputClass}
          />
          {error.konfirmasi && (
            <p className="mt-1 text-xs text-red-600">{error.konfirmasi}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1 block text-sm font-medium">Role</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className={inputClass}
          >
            {ROLE.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </select>
          {error.role && (
            <p className="mt-1 text-xs text-red-600">{error.role}</p>
          )}
        </div>
      </div>

      <div className="mt-6 flex gap-2">
        <button
          type="submit"
          className="rounded-full bg-primary px-5 py-2 text-sm font-semibold text-white"
        >
          {modeEdit ? "Simpan Perubahan" : "Daftarkan Akun"}
        </button>
        {modeEdit && (
          <button
            type="button"
            onClick={onBatal}
            className="rounded-full border border-primary px-5 py-2 text-sm font-semibold text-primary"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}