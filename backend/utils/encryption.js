const crypto = require("crypto");

const ALGORITHM = "aes-256-cbc";
const KEY = Buffer.from(process.env.ENCRYPTION_KEY, "utf8").slice(0, 32);
const IV = Buffer.from(process.env.ENCRYPTION_IV, "utf8").slice(0, 16);

// تشفير الملف
const encryptFile = (buffer) => {
  const cipher = crypto.createCipheriv(ALGORITHM, KEY, IV);
  const encrypted = Buffer.concat([cipher.update(buffer), cipher.final()]);
  return encrypted;
};

// فك تشفير الملف
const decryptFile = (encryptedBuffer) => {
  const decipher = crypto.createDecipheriv(ALGORITHM, KEY, IV);
  const decrypted = Buffer.concat([
    decipher.update(encryptedBuffer),
    decipher.final(),
  ]);
  return decrypted;
};

module.exports = { encryptFile, decryptFile };
