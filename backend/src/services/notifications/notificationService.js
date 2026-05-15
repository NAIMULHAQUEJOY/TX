const pool = require("../../config/db");

const createNotification = async ({
  user_id,
  title,
  message,
  type = "SYSTEM"
}) => {

  await pool.query(
    `INSERT INTO notifications
     (user_id, title, message, type, status)
     VALUES ($1,$2,$3,$4,'unread')`,
    [user_id, title, message, type]
  );
};

module.exports = { createNotification };