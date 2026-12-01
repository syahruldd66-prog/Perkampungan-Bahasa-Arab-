// Jalankan dari folder utama proyek: npm run seed:participants
// Membuat 33 akun peserta. Akun yang sudah ada tidak akan ditimpa.
require('dotenv').config();
const path = require('path');
const fs = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');

const dataDir = path.join(__dirname, '..', 'data');
fs.mkdirSync(dataDir, { recursive: true });
const dbPath = path.join(dataDir, 'app.db');
const db = new Database(dbPath);

// Pastikan tabel users tersedia (struktur sama dengan server.js).
db.exec(`CREATE TABLE IF NOT EXISTS users (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 username TEXT UNIQUE NOT NULL,
 full_name TEXT NOT NULL,
 password_hash TEXT NOT NULL,
 role TEXT NOT NULL CHECK(role IN ('admin','student')),
 group_name TEXT DEFAULT '',
 active INTEGER DEFAULT 1,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
)`);

const insert = db.prepare(`INSERT INTO users(username,full_name,password_hash,role,group_name)
 VALUES(?,?,?,'student','')`);
const exists = db.prepare('SELECT id FROM users WHERE username=?');
const createAll = db.transaction(() => {
  let created = 0;
  let skipped = 0;
  for (let i = 1; i <= 33; i++) {
    const no = String(i).padStart(2, '0');
    const username = `peserta${no}`;
    const password = `Arab${no}Wajo`;
    if (exists.get(username)) { skipped++; continue; }
    insert.run(username, `Peserta ${no}`, bcrypt.hashSync(password, 12));
    created++;
  }
  return { created, skipped };
});

const result = createAll();
console.log(`Selesai. Akun baru dibuat: ${result.created}; sudah ada/dilewati: ${result.skipped}.`);
console.log('Daftar username dan kata sandi sementara ada di scripts/akun-peserta-33.csv.');
db.close();
