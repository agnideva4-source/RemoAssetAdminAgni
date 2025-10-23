import CryptoJS from "crypto-js";

const SECRET_KEY =
  process.env.ENCRYPTION_KEY ||
  "fa00e2f351808143ffd0132fd51c5640e5faf0f47b3a35591a2c0ff7fcd35512";

export function encryptId(text: string): string {
  const encrypted = CryptoJS.AES.encrypt(text, SECRET_KEY).toString();
  return encodeURIComponent(encrypted);
}

export function decryptId(encryptedText: string): string {
  const decoded = decodeURIComponent(encryptedText);
  const decrypted = CryptoJS.AES.decrypt(decoded, SECRET_KEY);
  return decrypted.toString(CryptoJS.enc.Utf8);
}

export function isEncryptedId(text: string): boolean {
  try {
    const decoded = decodeURIComponent(text);
    const decrypted = CryptoJS.AES.decrypt(decoded, SECRET_KEY);
    const decryptedText = decrypted.toString(CryptoJS.enc.Utf8);
    return decryptedText.length > 0;
  } catch {
    return false;
  }
}
