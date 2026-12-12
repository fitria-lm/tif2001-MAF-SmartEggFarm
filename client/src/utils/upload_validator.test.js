// client/src/utils/upload_validator.test.js
import { describe, test, expect } from 'vitest';
import { validateUploadFile } from './upload_validator';

describe('Validasi Client-Side Media Upload', () => {
  test('Menerima file gambar JPEG/PNG/WebP di bawah 2MB', () => {
    const validFile = { type: 'image/webp', size: 1024 * 1024 }; // 1 MB
    expect(validateUploadFile(validFile).valid).toBe(true);
  });

  test('Menolak file selain JPEG/PNG/WebP (misal GIF atau PDF)', () => {
    const invalidType = { type: 'image/gif', size: 500 * 1024 };
    expect(validateUploadFile(invalidType).valid).toBe(false);
  });

  test('Menolak file gambar berukuran lebih dari 2MB', () => {
    const invalidSize = { type: 'image/png', size: 3 * 1024 * 1024 }; // 3 MB
    expect(validateUploadFile(invalidSize).valid).toBe(false);
  });
});