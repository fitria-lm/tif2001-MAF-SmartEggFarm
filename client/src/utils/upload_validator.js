// client/src/utils/upload_validator.js
export const MAX_FILE_SIZE = 2 * 1024 * 1024; // 2 MB
export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export function validateUploadFile(file) {
  if (!file) return { valid: false, message: 'File tidak ditemukan' };

  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return { valid: false, message: 'Format file harus JPEG, PNG, atau WebP' };
  }

  if (file.size > MAX_FILE_SIZE) {
    return { valid: false, message: 'Ukuran file maksimal 2 MB' };
  }

  return { valid: true, message: 'File valid' };
}