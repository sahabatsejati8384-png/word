CARA PASANG DI GITHUB PAGES
1. Buat repositori baru di github.com (Public), mis. "word".
2. Upload SEMUA file di folder ini ke repositori (index.html, sw.js, manifest.webmanifest, 3 file icon-*.png, version.json).
3. Settings > Pages > Source: "Deploy from a branch" > Branch: main, folder: / (root) > Save.
4. Tunggu 1-2 menit. Alamatnya: https://NAMAKAMU.github.io/word/
5. Buka alamat itu di Chrome tablet SAAT ONLINE, tunggu sampai terbuka penuh (font ikut tersimpan).
6. Menu Chrome (titik tiga) > "Instal aplikasi" / "Tambahkan ke layar utama".
7. Setelah itu aplikasi bisa dibuka offline.

APK: buka https://www.pwabuilder.com , masukkan alamat di langkah 4, pilih Android > Download.

MEMPERBARUI (3 hal, nomornya harus sama):
 a. APP_VERSI di index.html (mis. '4' -> '5')
 b. "versi" di version.json (mis. "4" -> "5")
 c. VERSI di sw.js (mis. 'v4' -> 'v5')
Upload ketiga file itu ke GitHub. Aplikasi yang sedang terpasang akan menampilkan tombol "Perbarui" saat online.

UNTUK APK: isi URL_GITHUB di index.html (dekat atas bagian PENGECEK VERSI) dengan alamat Pages, mis. 'https://namakamu.github.io/word/', lalu buat APK sekali lagi. Setelah itu APK akan menampilkan tombol Perbarui bila ada versi baru di GitHub.
