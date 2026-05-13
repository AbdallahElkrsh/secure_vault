const crypto = require("crypto");

// توليد RSA key pair (بيتعمل مرة واحدة عند الـ startup)
let privateKey, publicKey;

const generateKeyPair = () => {
  const keyPair = crypto.generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
  privateKey = keyPair.privateKey;
  publicKey = keyPair.publicKey;
  console.log("RSA Key Pair Generated");
};

// توقيع الـ hash
const signHash = (hash) => {
  const sign = crypto.createSign("SHA256");
  sign.update(hash);
  sign.end();
  return sign.sign(privateKey, "hex");
};

// التحقق من التوقيع
const verifySignature = (hash, signature) => {
  try {
    const verify = crypto.createVerify("SHA256");
    verify.update(hash);
    verify.end();
    return verify.verify(publicKey, signature, "hex");
  } catch {
    return false;
  }
};

module.exports = { generateKeyPair, signHash, verifySignature };
