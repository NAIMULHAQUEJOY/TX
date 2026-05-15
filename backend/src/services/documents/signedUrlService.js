const crypto = require("crypto");

/**
 * Generate secure signed URL for file access
 */
const generateSignedUrl = (fileUrl, userId) => {

  // create simple secure token
  const token = crypto
    .createHash("sha256")
    .update(fileUrl + userId + process.env.JWT_SECRET)
    .digest("hex");

  // expiry (optional concept)
  const expires = Date.now() + 10 * 60 * 1000; // 10 min

  return `${fileUrl}?token=${token}&expires=${expires}`;
};

module.exports = { generateSignedUrl };