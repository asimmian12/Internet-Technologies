// Import the MySQL2 library so the application can connect to a MySQL database.
// The promise version allows me to use async/await when working with the database.
import mysql from "mysql2/promise";

// Create and export a connection pool so other files can use it
// to communicate with the MySQL database.
export const pool = mysql.createPool({

  // The address of the computer where the MySQL database is running.
  // If MYSQL_HOST is not set in the environment variables, use localhost (127.0.0.1).
  host: process.env.MYSQL_HOST || "127.0.0.1",

  // The port MySQL uses to accept connections.
  // Number() converts the environment variable from a string into a number.
  // If MYSQL_PORT is not set, use the default MySQL port 3306.
  port: Number(process.env.MYSQL_PORT) || 3306,

  // The username used to log in to the MySQL database.
  // If MYSQL_USER is not set, use the default root account.
  user: process.env.MYSQL_USER || "root",

  // The password used to access the MySQL database.
  // If MYSQL_PASSWORD is not set, use an empty password.
  password: process.env.MYSQL_PASSWORD || "",

  // The name of the database the application will connect to.
  // If MYSQL_DATABASE is not set, use internet_technologies.
  database: process.env.MYSQL_DATABASE || "internet_technologies",

  // If MYSQL_SSL is set to "true" in the environment variables, use SSL to connect to the database.
  // The rejectUnauthorized: false option allows the application to connect to a database with a self-signed SSL certificate.
  // If MYSQL_SSL is not set to "true", do not use SSL when connecting to the database.
  ssl: process.env.MYSQL_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  
  // Set the maximum number of database connections that can be open at once.
  // This allows multiple database operations to share the connection pool.
  connectionLimit: 10,
});