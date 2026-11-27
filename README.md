# LUAHUB SHARE

Website katalog link dengan Firebase Hosting, Firestore, Authentication Google, dan Cloud Functions.

## Sebelum deploy
1. Buat project di Firebase Console.
2. Aktifkan Authentication > Sign-in method > Google.
3. Buat Firestore Database.
4. Daftarkan Web App Firebase, lalu isi `public/firebase-config.js`.
5. Pasang Firebase CLI: `npm install -g firebase-tools`
6. Login dan pilih project:
   - `firebase login`
   - `firebase use --add`
7. Isi email admin sebagai parameter:
   - `firebase functions:config:set` tidak dipakai pada template ini.
   - Saat deploy pertama, Cloud Functions akan meminta nilai `ADMIN_EMAIL`. Isi email Google admin yang benar.
8. Set kode redeem sebagai secret server:
   - `firebase functions:secrets:set REDEEM_CODE`
   - Masukkan kode redeem secara tersembunyi saat diminta. Jangan tulis di source code, GitHub, chat publik, atau screenshot.
9. Deploy:
   - `cd functions && npm install && cd ..`
   - `firebase deploy`

## Penting
- Jangan commit file berisi secret atau private key.
- `firebase-config.js` berisi konfigurasi web Firebase, bukan kode redeem.
- Semua link publik dapat dibaca siapa pun.
- Hanya email admin yang ditentukan pada parameter `ADMIN_EMAIL` yang bisa upload melalui Cloud Function.
- Redeem membuka dashboard member. Hak upload tetap admin-only.
- Batasi penggunaan Firebase di Firebase Console dan aktifkan App Check sebelum website dipakai publik.
- GitHub Pages tidak menjalankan Cloud Functions. Hosting website ini harus menggunakan Firebase Hosting agar backend callable berfungsi.
