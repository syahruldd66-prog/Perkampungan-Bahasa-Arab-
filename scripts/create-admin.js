require("dotenv").config();
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const fs = require("fs");
const path = require("path");

// Harus sama dengan lokasi database yang dipakai server.js.
const dataDir = path.join(__dirname, "..", "data");
const dbPath = path.join(dataDir, "app.db");
const username = String(process.env.ADMIN_USERNAME || process.argv[2] || "").trim();
const password = String(process.env.ADMIN_PASSWORD || process.argv[3] || "");
const fullName = String(process.env.ADMIN_FULL_NAME || "Administrator").trim();

if (!username || username.length < 3 || username.length > 40) {
  console.error("Username admin wajib 3–40 karakter.");
  process.exit(1);
}
if (password.length < 12) {
  console.error("Password admin wajib minimal 12 karakter.");
  process.exit(1);
}
if (!fullName || fullName.length > 100) {
  console.error("Nama admin tidak valid (maksimal 100 karakter).");
  process.exit(1);
}

fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(dbPath);
try {
  // Skema users disamakan dengan tabel yang dibuat server.js.
  db.exec(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin','student')),
    group_name TEXT DEFAULT '',
    active INTEGER DEFAULT 1,
    google_sub TEXT UNIQUE,
    email TEXT UNIQUE,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  const existing = db.prepare("SELECT id, role FROM users WHERE username = ?").get(username);
  if (existing) {
    console.error(`Username '${username}' sudah digunakan. Tidak ada perubahan yang dilakukan.`);
    process.exitCode = 1;
  } else {
    const passwordHash = bcrypt.hashSync(password, 12);
    db.prepare("INSERT INTO users(username, full_name, password_hash, role, active) VALUES(?,?,?,'admin',1)")
      .run(username, fullName, passwordHash);
    console.log("Akun admin berhasil dibuat.");
    console.log(`Database: ${dbPath}`);
    console.log(`Username: ${username}`);
    console.log("Password tidak ditampilkan. Simpan dengan aman.");
  }
} catch (error) {
  console.error("Gagal membuat admin:", error.message);
  process.exitCode = 1;
} finally {
  db.close();
}
