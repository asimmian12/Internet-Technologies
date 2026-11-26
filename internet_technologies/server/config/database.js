import mysql from "mysql2/promise";

export const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || "127.0.0.1",
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || "root",
  password: process.env.MYSQL_PASSWORD || "",
  database: process.env.MYSQL_DATABASE || "internet_technologies",
  waitForConnections: true,
  connectionLimit: 10,
});

export async function initializeDatabase() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      email VARCHAR(254) NOT NULL,
      auth_provider VARCHAR(50) NOT NULL DEFAULT 'email',
      password_hash VARCHAR(255) NULL,
      role VARCHAR(30) NOT NULL DEFAULT 'visitor',
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      UNIQUE KEY uq_users_email (email)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
  `);

  await addColumnIfMissing("users", "terms_accepted_at", "TIMESTAMP NULL");
  await addColumnIfMissing("users", "marketing_consent", "BOOLEAN NOT NULL DEFAULT FALSE");
  await addColumnIfMissing("vendors", "image_url", "VARCHAR(2048) NULL");
  await addColumnIfMissing("vendors", "website_url", "VARCHAR(2048) NULL");
  await addColumnIfMissing("vendors", "social_url", "VARCHAR(2048) NULL");
  await addColumnIfMissing("vendors", "created_at", "TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP");
  await addColumnIfMissing("events", "description", "TEXT NULL");
  await addColumnIfMissing("events", "end_time", "TIME NULL");

  const [ownerColumns] = await pool.execute(
    `SELECT IS_NULLABLE AS nullable
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'vendors' AND COLUMN_NAME = 'owner_id'`,
  );
  if (ownerColumns[0]?.nullable === "NO") {
    await pool.query("ALTER TABLE vendors MODIFY owner_id INT UNSIGNED NULL");
  }
}

async function addColumnIfMissing(table, column, definition) {
  const [rows] = await pool.execute(
    `SELECT COUNT(*) AS found
     FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [table, column],
  );

  if (rows[0].found === 0) {
    await pool.query(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}
