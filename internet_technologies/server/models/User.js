import { pool } from "../config/database.js";

export async function createUser({ firstName, lastName, email, passwordHash }) {
  const [result] = await pool.execute(
    `INSERT INTO users (
       first_name, last_name, email, password_hash, terms_accepted_at
     ) VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
    [firstName, lastName, email, passwordHash],
  );

  return {
    id: result.insertId,
    firstName,
    lastName,
    name: `${firstName} ${lastName}`,
    email,
    role: "visitor",
  };
}

export async function findUserByEmail(email) {
  const [rows] = await pool.execute(
    `SELECT id, first_name AS firstName, last_name AS lastName, email,
            password_hash AS passwordHash, role
     FROM users WHERE email = ? LIMIT 1`,
    [email],
  );

  const user = rows[0];
  return user ? { ...user, name: `${user.firstName} ${user.lastName}` } : null;
}

export async function findUserById(id) {
  const [rows] = await pool.execute(
    `SELECT id, first_name AS firstName, last_name AS lastName, email, role
     FROM users WHERE id = ? LIMIT 1`,
    [id],
  );

  const user = rows[0];
  return user ? { ...user, name: `${user.firstName} ${user.lastName}` } : null;
}
