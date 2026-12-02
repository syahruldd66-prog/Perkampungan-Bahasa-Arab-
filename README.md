# Perkampungan Bahasa Arab — SMKN 1 Wajo

## Perubahan versi ini
- Login Google peserta dihapus.
- Peserta cukup mengisi nama lengkap dan nama kelompok.
- Setiap peserta dan aktivitasnya dicatat pada log admin.
- Login admin tetap terpisah dan hanya menerima akun dengan role `admin`.
- Admin dapat melihat daftar peserta, kelompok, waktu masuk/terakhir aktif, jumlah aktivitas, rata-rata nilai, dan detail log.

## Menjalankan lokal
1. Install Node.js 20/22.
2. Jalankan `npm install`.
3. Buat admin dengan environment variables (password minimal 12 karakter):
   - `ADMIN_USERNAME=smkn1wajo`
   - `ADMIN_PASSWORD` = password kuat pilihan admin (minimal 12 karakter)
   - Jalankan `npm run create-admin`.
4. Atur `SESSION_SECRET` dengan nilai acak yang panjang.
5. Jalankan `npm start`.

Contoh PowerShell:
```powershell
$env:ADMIN_USERNAME="smkn1wajo"
$env:ADMIN_PASSWORD="GantiDenganPasswordKuat12!"
npm run create-admin
npm start
```

Contoh macOS/Linux:
```bash
ADMIN_USERNAME=smkn1wajo ADMIN_PASSWORD='GantiDenganPasswordKuat12!' npm run create-admin
npm start
```

## Catatan deployment
Akun yang dibuat oleh `create-admin` masuk ke SQLite lokal `data/app.db`. Pada Vercel, filesystem fungsi serverless tidak persisten dan setiap deployment dapat memiliki database terpisah. Karena itu, jangan menganggap akun admin lokal otomatis tersedia di website online. Untuk penggunaan online yang stabil, pindahkan tabel `users`, `guests`, `guest_activities`, `activities`, `lessons`, dan `vocabulary` ke database PostgreSQL persisten serta gunakan session store persisten.

Peserta tidak perlu OAuth Client ID atau Client Secret lagi. Hapus variabel `GOOGLE_CLIENT_ID` jika hanya dipakai untuk login peserta versi lama.

## Keamanan
- Jangan commit `.env`, password, atau file database.
- Username admin tetap `smkn1wajo` bila dipilih saat membuat admin.
- Gunakan password minimal 12 karakter dan jangan bagikan kepada peserta.
- Form peserta tanpa login cocok untuk kegiatan kelas; karena tidak ada verifikasi identitas, peserta dapat mengetik nama orang lain. Gunakan pengawasan panitia.
