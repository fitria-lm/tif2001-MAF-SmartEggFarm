// Logika & data dummy halaman Operasional > Pendaftaran Akun.
// Password tidak pernah disimpan di frontend: hash bcrypt dibuat oleh backend.

export const ROLE_OWNER = "owner";

// value disimpan di kolom users.role, label dipakai untuk tampilan.
export const ROLE = [
  { value: "owner", label: "Owner" },
  { value: "kasir", label: "Kasir" },
  { value: "abk", label: "ABK (Anak Buah Kandang)" },
];

// Batas panjang mengikuti kolom tabel users. Password maksimal 72 karena batas bcrypt.
export const BATAS = {
  nama: 100,
  username: 50,
  passwordMin: 8,
  passwordMax: 72,
};

export const akunAwal = [
  { id: 1, username: "aryo", nama: "Bos Aryo", role: "owner" },
  { id: 2, username: "siti", nama: "Siti Rahma", role: "kasir" },
  { id: 3, username: "joko", nama: "Joko Prasetyo", role: "abk" },
  { id: 4, username: "dewi", nama: "Dewi Lestari", role: "abk" },
];

// Sementara akun yang sedang login disimulasikan. Nanti diambil dari proses login.
export const AKUN_LOGIN_DUMMY = akunAwal[0];

export function labelRole(role) {
  return ROLE.find((r) => r.value === role)?.label ?? role;
}

// Username tidak membedakan huruf besar dan kecil.
// idAbaikan: id akun yang sedang diedit, supaya username miliknya sendiri tidak dianggap kembar.
export function usernameSudahAda(daftar, username, idAbaikan = null) {
  const cari = String(username).trim().toLowerCase();
  return daftar.some(
    (item) =>
      (idAbaikan === null || item.id !== idAbaikan) &&
      item.username.toLowerCase() === cari,
  );
}

// Mengembalikan objek error per field. Objek kosong berarti data valid.
// Mode edit (idEdit terisi): password boleh kosong, artinya tidak diubah.
export function validasiAkun(data, { daftar = [], idEdit = null } = {}) {
  const errors = {};
  const nama = String(data.nama ?? "").trim();
  const username = String(data.username ?? "").trim();
  const password = String(data.password ?? "");
  const konfirmasi = String(data.konfirmasi ?? "");
  const modeEdit = idEdit !== null;

  if (!nama) {
    errors.nama = "Nama wajib diisi";
  } else if (nama.length > BATAS.nama) {
    errors.nama = `Nama maksimal ${BATAS.nama} karakter`;
  }

  if (!username) {
    errors.username = "Username wajib diisi";
  } else if (username.length < 3 || username.length > BATAS.username) {
    errors.username = `Username 3 sampai ${BATAS.username} karakter`;
  } else if (!/^[a-zA-Z0-9._]+$/.test(username)) {
    errors.username = "Username hanya boleh huruf, angka, titik, dan garis bawah";
  } else if (usernameSudahAda(daftar, username, idEdit)) {
    errors.username = "Username sudah dipakai";
  }

  if (!ROLE.some((r) => r.value === data.role)) {
    errors.role = "Pilih role";
  }

  const perluPassword = !modeEdit || password !== "" || konfirmasi !== "";
  if (perluPassword) {
    if (!password) {
      errors.password = "Password wajib diisi";
    } else if (password.length < BATAS.passwordMin) {
      errors.password = `Password minimal ${BATAS.passwordMin} karakter`;
    } else if (password.length > BATAS.passwordMax) {
      errors.password = `Password maksimal ${BATAS.passwordMax} karakter`;
    } else if (konfirmasi !== password) {
      errors.konfirmasi = "Konfirmasi password tidak sama";
    }
  }

  return errors;
}

// Mengubah isi form menjadi data akun untuk disimpan. Password sengaja tidak dibawa.
export function buatAkun(data, id) {
  return {
    id,
    username: String(data.username).trim().toLowerCase(),
    nama: String(data.nama).trim(),
    role: data.role,
  };
}

export function buatIdAkun(daftar) {
  if (daftar.length === 0) return 1;
  return Math.max(...daftar.map((item) => item.id)) + 1;
}

export function jumlahOwner(daftar) {
  return daftar.filter((item) => item.role === ROLE_OWNER).length;
}

// Hasil: { owner: 1, kasir: 1, abk: 2 } (semua role selalu ada).
export function jumlahPerRole(daftar) {
  const hasil = Object.fromEntries(ROLE.map((r) => [r.value, 0]));
  daftar.forEach((item) => {
    if (item.role in hasil) hasil[item.role] += 1;
  });
  return hasil;
}

// Mengembalikan pesan penolakan, atau null jika perubahan role boleh.
export function cekUbahRole(akunLama, roleBaru, daftar) {
  if (
    akunLama.role === ROLE_OWNER &&
    roleBaru !== ROLE_OWNER &&
    jumlahOwner(daftar) <= 1
  ) {
    return "Owner terakhir tidak dapat diubah menjadi role lain.";
  }
  return null;
}

// Mengembalikan pesan penolakan, atau null jika akun boleh dihapus.
export function cekHapusAkun(target, daftar, akunLogin) {
  if (!akunLogin || akunLogin.role !== ROLE_OWNER) {
    return "Hanya Owner yang dapat menghapus akun.";
  }
  if (target.id === akunLogin.id) {
    return "Akun yang sedang login tidak dapat dihapus.";
  }
  if (target.role === ROLE_OWNER && jumlahOwner(daftar) <= 1) {
    return "Owner terakhir tidak dapat dihapus.";
  }
  return null;
}

// Urutan: owner, kasir, abk; di dalam satu role diurutkan menurut nama.
export function urutkanAkun(daftar) {
  const urutanRole = (role) => ROLE.findIndex((r) => r.value === role);
  return [...daftar].sort(
    (a, b) =>
      urutanRole(a.role) - urutanRole(b.role) || a.nama.localeCompare(b.nama),
  );
}