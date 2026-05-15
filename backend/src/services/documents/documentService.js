const pool = require("../../config/db");
const crypto = require("crypto");

const uploadDocument = async (data) => {

  const hash = crypto
    .createHash("sha256")
    .update(JSON.stringify(data))
    .digest("hex");

  const result = await pool.query(
    `INSERT INTO documents
     (owner_id, tenant_id, type, file_url, hash)
     VALUES ($1,$2,$3,$4,$5)
     RETURNING *`,
    [
      data.owner_id,
      data.tenant_id,
      data.type,
      data.file_url,
      hash
    ]
  );

  return result.rows[0];
};

module.exports = { uploadDocument };