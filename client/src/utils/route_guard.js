import { getUser, getToken } from "../services/auth_service";

/**
 * Baca klaim role dari payload JWT.
 * Dipakai sebagai fallback jika data user di localStorage belum memuat role.
 */
export function bacaRoleDariToken(token) {
  try {
    if (!token) return null;
    const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const { role } = JSON.parse(atob(payload));
    return role ?? null;
  } catch {
    return null;
  }
}

/**
 * Cek apakah user boleh mengakses rute.
 * - allowedRoles tidak diberikan -> semua user yang login boleh
 * - allowedRoles berupa array -> role user harus ada di dalamnya
 * Role diambil dari data user; bila kosong, fallback ke klaim JWT.
 */
export function bisaAksesRute(allowedRoles) {
  if (!Array.isArray(allowedRoles) || allowedRoles.length === 0) return true;
  const user = getUser();
  const role = user?.role ?? bacaRoleDariToken(getToken());
  if (!role) return false;
  return allowedRoles.includes(role);
}