# Perkampungan Bahasa Arab — SMKN 1 Wajo

Starter website full-stack dengan:
- Login peserta dengan Google dan persetujuan admin; login username/password khusus admin.
- Dashboard monitoring admin, filter kelompok, status akun, detail aktivitas peserta.
- Dashboard peserta dan catatan progres.
- Materi dasar, kamus mufradat, dan AI guru pribadi.
- Database SQLite dan password yang di-hash.

## Kebutuhan
Node.js 20 atau lebih baru dan npm.

## Menjalankan di komputer
1. Ekstrak ZIP ini.
2. Buka terminal pada folder proyek.
3. Jalankan `npm install`.
4. Salin `.env.example` menjadi `.env`.
5. Isi `SESSION_SECRET` dengan string acak yang panjang.
6. Buat admin pertama:
   - Linux/macOS: `ADMIN_USERNAME=admin ADMIN_PASSWORD='password-kuat-minimal-12' npm run create-admin`
   - Windows PowerShell: `$env:ADMIN_USERNAME='admin'; $env:ADMIN_PASSWORD='password-kuat-minimal-12'; npm run create-admin`
7. Jalankan `npm start`.
8. Buka `http://localhost:3000`.

## Mengaktifkan AI
Buat API key pada akun penyedia AI, lalu masukkan `OPENAI_API_KEY` ke `.env` di server. Jangan pernah menaruh API key di file HTML atau membagikannya ke peserta. Model dapat diubah melalui `OPENAI_MODEL`. Restart server setelah mengubah `.env`.

## Deploy online
Deploy ke hosting yang mendukung Node.js dan penyimpanan disk persisten. Pastikan:
- HTTPS aktif.
- `SESSION_SECRET` dan `OPENAI_API_KEY` diatur sebagai environment variables di hosting.
- Folder `data/` berada di persistent volume dan dicadangkan berkala.
- Jangan mengunggah file `.env`, database, atau kredensial ke repositori publik.
- Ganti kredensial admin sementara dan bagikan akun peserta secara pribadi.

## Catatan penting sebelum dipakai resmi
Ini adalah starter yang dapat dijalankan dan dikembangkan, bukan layanan yang sudah online. Perlu uji coba, kebijakan privasi sekolah, backup, pengaturan hosting, dan pemeriksaan keamanan sebelum digunakan dengan data peserta sungguhan. Fitur nilai/kuis dapat diperluas dengan bank soal dan mekanisme penilaian yang disepakati pembina.

## Login Google dengan persetujuan admin

Peserta memilih tombol **Masuk dengan Google**. Jika belum pernah disetujui, sistem mencatat permintaan pada menu admin **Persetujuan Akun**. Admin dapat menyetujui atau menolak permintaan. Setelah disetujui, peserta dapat masuk dengan akun Google yang sama. Login username/password tetap tersedia khusus admin melalui bagian **Login khusus Admin**.

### Konfigurasi Google OAuth

1. Buat OAuth Client ID tipe **Web application** pada Google Cloud Console dan aktifkan Google Identity Services.
2. Tambahkan domain website Vercel pada Authorized JavaScript origins, misalnya `https://nama-proyek.vercel.app`.
3. Tambahkan environment variable `GOOGLE_CLIENT_ID` di Vercel dengan Client ID tersebut.
4. Redeploy website. Jangan memasukkan Client Secret ke frontend atau membagikan kredensial rahasia.

Permintaan persetujuan dan akun pada paket ini masih disimpan di SQLite lokal. **Penting:** SQLite lokal dan sesi berbasis file tidak persisten pada Vercel serverless. Agar log persetujuan dan akun tidak hilang, website harus dimigrasikan ke PostgreSQL dan session store persisten sebelum digunakan resmi di Vercel. Fitur Google juga belum bisa digunakan sampai `GOOGLE_CLIENT_ID` diisi dan domain Vercel didaftarkan di Google Cloud.

## Pemeriksaan login Google

Jika tombol Google tidak muncul atau tidak bisa digunakan:

1. Pastikan `GOOGLE_CLIENT_ID` sudah diatur pada Environment Variables hosting. Nilainya harus berupa OAuth Client ID tipe **Web application**, bukan Client Secret.
2. Pada Google Cloud Console → Google Auth Platform / Credentials, tambahkan alamat domain website (contoh `https://nama-proyek.vercel.app`) ke **Authorized JavaScript origins**. Jangan menambahkan path `/api` di bagian origins.
3. Pastikan halaman website dibuka melalui HTTPS dan domain yang dibuka sama persis dengan domain yang didaftarkan di Google Cloud.
4. Redeploy setelah mengubah Environment Variables.
5. Buka ulang website, lalu coba tombol Google. Peserta baru akan tercatat sebagai permintaan dan harus disetujui admin.

Kode halaman sekarang menampilkan pesan yang lebih jelas jika Client ID belum diisi atau pustaka Google gagal dimuat. Server memverifikasi ID token di backend memakai `google-auth-library`.

## Membuat akun admin

Gunakan `npm run create-admin` dengan `ADMIN_USERNAME` dan `ADMIN_PASSWORD` yang disetel secara lokal/aman. Password minimal 12 karakter. Jangan commit file `.env` dan jangan membagikan password.

**Penting untuk hosting serverless:** proyek ini masih memakai SQLite lokal dan sesi SQLite. Pada Vercel serverless, file lokal tidak boleh dianggap sebagai penyimpanan permanen. Login Google dapat berhasil diverifikasi, tetapi permintaan persetujuan, akun, dan sesi memerlukan database serta session store persisten agar dapat dipakai stabil. Sebelum penggunaan resmi di Vercel, migrasikan penyimpanan ke PostgreSQL/layanan database persisten dan sesuaikan koneksi server.
