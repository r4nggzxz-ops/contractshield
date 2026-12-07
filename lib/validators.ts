export const EMAIL_PATTERN = /^\S+@\S+\.\S{2,}$/;
export const EMAIL_ERROR = 'Masukkan alamat email lengkap, misalnya nama@perusahaan.co.id';
export const isEmail = (value: string): boolean => EMAIL_PATTERN.test(value);
export const MIN_PASSWORD_LENGTH = 8;
