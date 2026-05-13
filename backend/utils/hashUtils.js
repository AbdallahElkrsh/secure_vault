const crypto = require("crypto");

// توليد SHA-256 hash للملف
const generateHash = (buffer) => {
  return crypto.createHash("sha256").update(buffer).digest("hex");
};

// مقارنة hash
const verifyHash = (buffer, storedHash) => {
  const newHash = generateHash(buffer);
  return newHash === storedHash;
};

module.exports = { generateHash, verifyHash };
