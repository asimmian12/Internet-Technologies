import { pool } from "../config/database.js";

function addName(user) {
  return user ? { ...user, name: `${user.firstName} ${user.lastName}` } : null;
}

export async function createUser({ firstName, lastName, email, passwordHash }) {
  const [result] = await pool.execute(
    `INSERT INTO users (first_name, last_name, email, auth_provider, password_hash)
     VALUES (?, ?, ?, 'password', ?)`,
    [firstName, lastName, email, passwordHash],
  );

  return addName({ id: result.insertId, firstName, lastName, email, role: "visitor" });
}

export async function findUserByEmail(email) {
  const [rows] = await pool.execute(
    `SELECT id, first_name AS firstName, last_name AS lastName, email,
            password_hash AS passwordHash, role
     FROM users WHERE email = ?`,
    [email],
  );

  return addName(rows[0]);
}

export async function findUserById(id) {
  const [rows] = await pool.execute(
    `SELECT id, first_name AS firstName, last_name AS lastName, email, role
     FROM users WHERE id = ?`,
    [id],
  );

  return addName(rows[0]);
}

export async function getPasswordHash(id) {
  const [rows] = await pool.execute("SELECT password_hash AS passwordHash FROM users WHERE id = ?", [id]);
  return rows[0]?.passwordHash ?? null;
}

export async function setPasswordHash(id, passwordHash) {
  await pool.execute("UPDATE users SET password_hash = ? WHERE id = ?", [passwordHash, id]);
}