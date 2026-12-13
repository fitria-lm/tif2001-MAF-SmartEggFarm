import { ROLE_OWNER, labelRole, urutkanAkun, cekHapusAkun } from "../utils/akun";

function RoleBadge({ role }) {
  const warna =
    role === ROLE_OWNER
      ? "bg-[#CD7E23]/20 text-[#CD7E23]"
      : "bg-[#ACC695]/40 text-[#3E7642]";
  return (
    <span
      className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${warna}`}
    >
      {labelRole(role)}
    </span>
  );
}

function ActionButtons({ row, alasanTolakHapus, onEdit, onDelete }) {
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => onEdit(row)}
        className="rounded-full border border-[#3E7642] px-3 py-1 text-xs font-medium text-[#3E7642] hover:bg-[#3E7642] hover:text-white"
      >
        Edit
      </button>
      <button
        type="button"
        onClick={() => onDelete(row)}
        disabled={Boolean(alasanTolakHapus)}
        title={alasanTolakHapus ?? "Hapus akun"}
        className="rounded-full border border-red-600 px-3 py-1 text-xs font-medium text-red-600 enabled:hover:bg-red-600 enabled:hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        Hapus
      </button>
    </div>
  );
}

// data = seluruh daftar akun (tidak difilter), karena aturan hapus
// menghitung jumlah Owner dari daftar ini.
export default function AkunTable({ data, akunLogin, onEdit, onDelete }) {
  const rows = urutkanAkun(data);

  if (rows.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-gray-500">
        Belum ada akun terdaftar.
      </p>
    );
  }

  const aksi = (row) => (
    <ActionButtons
      row={row}
      alasanTolakHapus={cekHapusAkun(row, data, akunLogin)}
      onEdit={onEdit}
      onDelete={onDelete}
    />
  );

  const penanda = (row) =>
    row.id === akunLogin?.id ? (
      <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-white">
        Anda
      </span>
    ) : null;

  return (
    <>
      {/* Desktop: tabel */}
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[#ACC695] text-[#3E7642]">
              <th className="px-3 py-2 font-semibold">Nama</th>
              <th className="px-3 py-2 font-semibold">Username</th>
              <th className="px-3 py-2 font-semibold">Role</th>
              <th className="px-3 py-2 font-semibold">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-gray-100">
                <td className="px-3 py-2">
                  {row.nama}
                  {penanda(row)}
                </td>
                <td className="px-3 py-2">{row.username}</td>
                <td className="px-3 py-2">
                  <RoleBadge role={row.role} />
                </td>
                <td className="px-3 py-2">{aksi(row)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: kartu */}
      <ul className="space-y-3 md:hidden">
        {rows.map((row) => (
          <li key={row.id} className="rounded-2xl border border-[#ACC695] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-sm font-semibold">
                {row.nama}
                {penanda(row)}
              </p>
              <RoleBadge role={row.role} />
            </div>
            <p className="mt-1 text-xs text-gray-600">@{row.username}</p>
            <div className="mt-3">{aksi(row)}</div>
          </li>
        ))}
      </ul>
    </>
  );
}