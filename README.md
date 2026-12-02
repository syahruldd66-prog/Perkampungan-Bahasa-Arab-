# Perkampungan Bahasa Arab — SMKN 1 Wajo (v2)

Platform pembelajaran Bahasa Arab dengan akses langsung untuk peserta tanpa login dan halaman khusus admin + log aktivitas.

## Fitur Utama
- **Peserta Langsung Belajar (Tanpa Login):** Pengunjung langsung masuk ke halaman belajar (Materi Dasar, Kamus Mufradat, AI Guru Pribadi, dan Catatan Progres di perangkat). Peserta cukup mengisi nama panggilan & kelompok (opsional) agar aktivitasnya tercatat di log admin.
- **Halaman Login Khusus Admin (`/admin`):** Terpisah dari halaman utama peserta. Menggunakan username dan password admin.
- **Log Aktivitas & Monitoring Admin:**
  - Melihat statistik keseluruhan (total aktivitas, peserta unik aktif, jumlah tanya AI, materi selesai).
  - Log lengkap aktivitas peserta secara real-time (nama peserta, kelompok, jenis aktivitas, detail, waktu, IP/perangkat).
  - Log aktivitas login & tindakan admin (`admin_logs`).
  - Filter berdasarkan jenis aktivitas atau pencarian nama, serta hapus/bersihkan log.

## Cara Menjalankan
1. Ekstrak ZIP ini dan buka terminal di folder proyek.
2. Jalankan `npm install`.
3. Salin `.env.example` menjadi `.env`, lalu isi `SESSION_SECRET`.
4. Buat akun admin pertama:
   - Linux/macOS/Termux: `ADMIN_USERNAME=admin ADMIN_PASSWORD='password-kuat-minimal-12' npm run create-admin`
   - Windows PowerShell: `$env:ADMIN_USERNAME='admin'; $env:ADMIN_PASSWORD='password-kuat-minimal-12'; npm run create-admin`
5. Jalankan `npm start`.
6. Buka `http://localhost:3000` untuk halaman peserta, dan `http://localhost:3000/admin` untuk halaman admin.
