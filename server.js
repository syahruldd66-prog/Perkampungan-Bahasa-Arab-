require("dotenv").config();
const express = require("express");
const session = require("express-session");
const SQLiteStore = require("connect-sqlite3")(session);
const Database = require("better-sqlite3");
const bcrypt = require("bcryptjs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = process.env.PORT || 3000;
const dataDir = path.join(__dirname, "data");
fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "app.db"));
db.pragma("journal_mode = WAL");

db.exec(`
CREATE TABLE IF NOT EXISTS admins (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 username TEXT UNIQUE NOT NULL,
 full_name TEXT NOT NULL,
 password_hash TEXT NOT NULL,
 active INTEGER DEFAULT 1,
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS participant_logs (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 guest_id TEXT DEFAULT '',
 participant_name TEXT NOT NULL,
 group_name TEXT DEFAULT '',
 type TEXT NOT NULL,
 title TEXT NOT NULL,
 detail TEXT DEFAULT '',
 ip_address TEXT DEFAULT '',
 user_agent TEXT DEFAULT '',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS admin_logs (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 admin_id INTEGER,
 admin_username TEXT NOT NULL,
 action TEXT NOT NULL,
 detail TEXT DEFAULT '',
 ip_address TEXT DEFAULT '',
 created_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS vocabulary (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 arabic TEXT NOT NULL,
 latin TEXT NOT NULL,
 meaning TEXT NOT NULL,
 example TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS lessons (
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 title TEXT NOT NULL,
 level TEXT NOT NULL,
 description TEXT NOT NULL,
 content TEXT NOT NULL
);
`);

if (db.prepare("SELECT COUNT(*) n FROM vocabulary").get().n === 0) {
  const insert = db.prepare("INSERT INTO vocabulary(arabic,latin,meaning,example) VALUES(?,?,?,?)");
  [
    ["السَّلَامُ عَلَيْكُمْ","As-salāmu 'alaikum","Semoga keselamatan tercurah kepadamu","السَّلَامُ عَلَيْكُمْ يَا أُسْتَاذُ"],
    ["صَبَاحُ الْخَيْرِ","Shabāhul-khair","Selamat pagi","صَبَاحُ الْخَيْرِ يَا صَدِيقِي"],
    ["شُكْرًا","Syukran","Terima kasih","شُكْرًا عَلَى مُسَاعَدَتِكَ"],
    ["عَفْوًا","'Afwan","Sama-sama / maaf","عَفْوًا يَا أَخِي"],
    ["مَدْرَسَةٌ","Madrasah","Sekolah","هَذِهِ مَدْرَسَةٌ كَبِيرَةٌ"],
    ["كِتَابٌ","Kitābun","Buku","هَذَا كِتَابٌ جَدِيدٌ"],
    ["قَلَمٌ","Qalamun","Pulpen","عِنْدِي قَلَمٌ"],
    ["مُعَلِّمٌ","Mu'allimun","Guru laki-laki","الْمُعَلِّمُ فِي الْفَصْلِ"],
    ["طَالِبٌ","Thālibun","Siswa laki-laki","أَنَا طَالِبٌ"],
    ["مَاءٌ","Mā'un","Air","أُرِيدُ مَاءً"],
    ["بَيْتٌ","Baitun","Rumah","بَيْتِي قَرِيبٌ"],
    ["صَدِيقٌ","Shadīqun","Teman","هَذَا صَدِيقِي"]
  ].forEach(x => insert.run(...x));
}

if (db.prepare("SELECT COUNT(*) n FROM lessons").get().n === 0) {
  const insert = db.prepare("INSERT INTO lessons(title,level,description,content) VALUES(?,?,?,?)");
  [
    ["Salam dan perkenalan","Pemula","Ungkapan dasar untuk menyapa dan memperkenalkan diri.","Pelajari: السَّلَامُ عَلَيْكُمْ (Assalamu'alaikum), اِسْمِي ... (Nama saya ...), أَنَا مِنْ ... (Saya dari ...). Contoh: السَّلَامُ عَلَيْكُمْ، اِسْمِي أَحْمَدُ."],
    ["Kata ganti (Dhamir)","Dasar","Mengenal kata ganti orang dalam Bahasa Arab.","أَنَا = saya, أَنْتَ = kamu laki-laki, أَنْتِ = kamu perempuan, هُوَ = dia laki-laki, هِيَ = dia perempuan, نَحْنُ = kami/kita."],
    ["Benda di sekolah","Pemula","Nama benda yang sering dijumpai di kelas.","كِتَابٌ = buku, قَلَمٌ = pulpen, سَبُّورَةٌ = papan tulis, كُرْسِيٌّ = kursi, فَصْلٌ = kelas."],
    ["Fi'il sederhana","Menengah","Mengenal kata kerja yang sering digunakan.","كَتَبَ = telah menulis, قَرَأَ = telah membaca, ذَهَبَ = telah pergi, جَلَسَ = telah duduk."]
  ].forEach(x => insert.run(...x));
}

app.set("trust proxy", 1);
app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "30kb" }));
app.use(express.urlencoded({ extended: false }));
app.use(session({
  store: new SQLiteStore({ db: "sessions.db", dir: dataDir }),
  secret: process.env.SESSION_SECRET || "development-only-change-this-secret",
  resave: false,
  saveUninitialized: false,
  cookie: {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 12 * 60 * 60 * 1000
  }
}));
app.use(express.static(path.join(__dirname, "public")));
app.use("/api/", rateLimit({ windowMs: 60 * 1000, limit: 120, standardHeaders: true, legacyHeaders: false }));

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 12,
  message: { error: "Terlalu banyak percobaan login. Coba lagi nanti." }
});

function getClientIp(req) {
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length) return fwd.split(",")[0].trim().slice(0, 64);
  return String(req.ip || "").slice(0, 64);
}

function logAdminAction(req, admin, action, detail = "") {
  try {
    db.prepare("INSERT INTO admin_logs(admin_id,admin_username,action,detail,ip_address) VALUES(?,?,?,?,?)")
      .run(admin?.id || null, admin?.username || "unknown", action, String(detail || "").slice(0, 300), getClientIp(req));
  } catch (e) {
    console.error("Gagal mencatat admin log:", e.message);
  }
}

function requireAdmin(req, res, next) {
  if (!req.session.admin) return res.status(401).json({ error: "Silakan login sebagai admin." });
  const admin = db.prepare("SELECT * FROM admins WHERE id=? AND active=1").get(req.session.admin.id);
  if (!admin) {
    req.session.destroy(() => {});
    return res.status(401).json({ error: "Sesi admin tidak valid." });
  }
  req.admin = admin;
  next();
}

// ==================== API PUBLIK (PESERTA TANPA LOGIN) ====================

app.get("/api/lessons", (req, res) => {
  res.json(db.prepare("SELECT id,title,level,description,content FROM lessons ORDER BY id").all());
});

app.get("/api/vocabulary", (req, res) => {
  res.json(db.prepare("SELECT * FROM vocabulary ORDER BY id").all());
});

app.post("/api/log", (req, res) => {
  const { guestId, participantName, groupName, type, title, detail } = req.body || {};
  const allowedTypes = ["visit", "lesson", "vocabulary", "ai_chat", "profile"];
  if (!allowedTypes.includes(type) || typeof title !== "string" || !title.trim()) {
    return res.status(400).json({ error: "Data log tidak valid." });
  }
  const cleanName = String(participantName || "Peserta Tamu").trim().slice(0, 60) || "Peserta Tamu";
  const cleanGroup = String(groupName || "").trim().slice(0, 60);
  const cleanGuest = String(guestId || "").trim().slice(0, 64);
  const cleanTitle = title.trim().slice(0, 140);
  const cleanDetail = String(detail || "").trim().slice(0, 500);
  const ua = String(req.headers["user-agent"] || "").slice(0, 180);

  db.prepare(`INSERT INTO participant_logs(guest_id,participant_name,group_name,type,title,detail,ip_address,user_agent)
              VALUES(?,?,?,?,?,?,?,?)`)
    .run(cleanGuest, cleanName, cleanGroup, type, cleanTitle, cleanDetail, getClientIp(req), ua);

  res.json({ ok: true });
});

app.post("/api/ai", async (req, res) => {
  const question = String(req.body?.question || "").trim();
  const participantName = String(req.body?.participantName || "Peserta Tamu").trim().slice(0, 60) || "Peserta Tamu";
  const groupName = String(req.body?.groupName || "").trim().slice(0, 60);
  const guestId = String(req.body?.guestId || "").trim().slice(0, 64);

  if (!question || question.length > 1200) {
    return res.status(400).json({ error: "Pertanyaan harus diisi (maksimal 1.200 karakter)." });
  }

  // Tetap catat ke log peserta meskipun API key AI belum diatur
  db.prepare(`INSERT INTO participant_logs(guest_id,participant_name,group_name,type,title,detail,ip_address,user_agent)
              VALUES(?,?,?,?,?,?,?,?)`)
    .run(guestId, participantName, groupName, "ai_chat", "Bertanya ke Ustadz AI", question.slice(0, 500), getClientIp(req), String(req.headers["user-agent"] || "").slice(0, 180));

  if (!process.env.OPENAI_API_KEY) {
    return res.status(503).json({ error: "AI belum diaktifkan. Admin perlu memasang OPENAI_API_KEY pada konfigurasi server." });
  }

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${process.env.OPENAI_API_KEY}` },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
        instructions: "Kamu adalah Ustadz AI, guru Bahasa Arab yang sabar untuk peserta Perkampungan Bahasa Arab SMKN 1 Wajo. Jawab dalam Bahasa Indonesia yang mudah dipahami. Ajarkan Bahasa Arab bertahap, sertakan tulisan Arab berharakat, transliterasi latin, arti, dan contoh jika relevan. Koreksi dengan sopan. Jangan mengarang kaidah; jika ada perbedaan pendapat, jelaskan singkat.",
        input: question,
        max_output_tokens: 700
      })
    });
    const data = await response.json();
    if (!response.ok) return res.status(502).json({ error: "Layanan AI belum dapat menjawab. Periksa konfigurasi API." });
    const answer = data.output?.flatMap(item => item.content || []).filter(c => c.type === "output_text").map(c => c.text).join("\n") || "Maaf, jawaban belum tersedia.";
    res.json({ answer });
  } catch (e) {
    res.status(502).json({ error: "Tidak dapat menghubungi layanan AI saat ini." });
  }
});

// ==================== API KHUSUS ADMIN & LOG ====================

app.post("/api/admin/login", loginLimiter, (req, res) => {
  const { username, password } = req.body || {};
  if (typeof username !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Isi username dan password admin." });
  }
  const cleanUser = username.trim();
  const admin = db.prepare("SELECT * FROM admins WHERE username=? AND active=1").get(cleanUser);
  if (!admin || !bcrypt.compareSync(password, admin.password_hash)) {
    logAdminAction(req, { id: null, username: cleanUser || "unknown" }, "LOGIN_FAILED", "Percobaan login admin gagal");
    return res.status(401).json({ error: "Username atau password admin salah." });
  }
  req.session.regenerate(err => {
    if (err) return res.status(500).json({ error: "Gagal membuat sesi admin." });
    req.session.admin = { id: admin.id };
    logAdminAction(req, admin, "LOGIN_SUCCESS", "Admin berhasil masuk ke panel");
    res.json({ admin: { id: admin.id, username: admin.username, fullName: admin.full_name } });
  });
});

app.get("/api/admin/me", requireAdmin, (req, res) => {
  res.json({ admin: { id: req.admin.id, username: req.admin.username, fullName: req.admin.full_name } });
});

app.post("/api/admin/logout", requireAdmin, (req, res) => {
  logAdminAction(req, req.admin, "LOGOUT", "Admin keluar dari panel");
  req.session.destroy(() => res.json({ ok: true }));
});

app.get("/api/admin/logs", requireAdmin, (req, res) => {
  const summary = db.prepare(`
    SELECT
      COUNT(*) AS totalLogs,
      COUNT(DISTINCT CASE WHEN guest_id != '' THEN guest_id ELSE participant_name END) AS uniqueParticipants,
      SUM(CASE WHEN type = 'lesson' THEN 1 ELSE 0 END) AS lessonCount,
      SUM(CASE WHEN type = 'ai_chat' THEN 1 ELSE 0 END) AS aiCount,
      SUM(CASE WHEN type = 'visit' THEN 1 ELSE 0 END) AS visitCount
    FROM participant_logs
  `).get();

  const participantLogs = db.prepare(`
    SELECT id, guest_id, participant_name, group_name, type, title, detail, ip_address, created_at
    FROM participant_logs
    ORDER BY id DESC
    LIMIT 300
  `).all();

  const adminLogs = db.prepare(`
    SELECT id, admin_username, action, detail, ip_address, created_at
    FROM admin_logs
    ORDER BY id DESC
    LIMIT 150
  `).all();

  res.json({ summary, participantLogs, adminLogs });
});

app.delete("/api/admin/logs/participants", requireAdmin, (req, res) => {
  const info = db.prepare("DELETE FROM participant_logs").run();
  logAdminAction(req, req.admin, "CLEAR_PARTICIPANT_LOGS", `Menghapus ${info.changes} baris log peserta`);
  res.json({ ok: true, deleted: info.changes });
});

app.delete("/api/admin/logs/participants/:id", requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  const info = db.prepare("DELETE FROM participant_logs WHERE id=?").run(id);
  if (!info.changes) return res.status(404).json({ error: "Log tidak ditemukan." });
  logAdminAction(req, req.admin, "DELETE_PARTICIPANT_LOG", `Menghapus log peserta ID #${id}`);
  res.json({ ok: true });
});

// Halaman khusus Admin terpisah di /admin
app.get(["/admin", "/admin/*"], (req, res) => {
  res.sendFile(path.join(__dirname, "public", "admin.html"));
});

// Halaman utama langsung masuk pembelajaran peserta (tanpa login)
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`Perkampungan Bahasa Arab berjalan di http://localhost:${PORT}`));
