# Perkampungan Bahasa Arab — SMKN 1 Wajo

Starter website full-stack dengan:
- Login peserta dengan Google dan persetujuan admin; login username/password khusus admin.
- Dashboard monitoring admin, filter kelompok, status akun, detail aktivitas peserta.
- Dashboard peserta dan catatan progres.
- Materi dasar, kamus mufradat, dan AI guru pribadi.
- Database SQLite dan password yang di-hash.

## Kebutuhan
Node.js 20 atau lebih baru dan npm.

## Menjalankan di komputer / Termux
1. Ekstrak ZIP ini.
2. Buka terminal pada folder proyek.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `SESSION_SECRET` dengan string acak yang panjang dan `GOOGLE_CLIENT_ID` dengan OAuth Client ID tipe Web application.
6. Buat admin pertama:
   - Linux/macOS/Termux: `ADMIN_USERNAME=admin ADMIN_PASSWORD='password-kuat-minimal-12' npm run create-admin`
   - Windows PowerShell: `$env:ADMIN_USERNAME='admin'; $env:ADMIN_PASSWORD='password-kuat-minimal-12'; npm run create-admin`
7. Jalankan `npm start`.
8. Buka `http://localhost:3000`.

## Konfigurasi Google OAuth
1. Buat OAuth Client ID tipe **Web application** pada Google Cloud Console dan aktifkan Google Identity Services.
2. Tambahkan domain website pada **Authorized JavaScript origins**, misalnya `https://nama-proyek.vercel.app` atau `http://localhost:3000`.
3. Tambahkan environment variable `GOOGLE_CLIENT_ID` di hosting/server dengan Client ID tersebut.
4. Redeploy / restart server.
