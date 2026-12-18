# ElectronicsMotion Web V6

Platform edukasi elektronika melalui animasi 3D, visualisasi teknologi, kotak ide konten, video edukasi, dan game kuis interaktif **Electronics Bird Challenge**.

> **Tagline:** Elektronika Jadi Lebih Mudah!

---

## Struktur Proyek

```text
index.html                     # Halaman utama semantik (V6)
api/
  youtube.js                   # Vercel Serverless Function untuk feed real-time YouTube RSS
assets/
  electronicsmotion-logo.webp  # Logo horizontal resmi (2000x666, transparan)
  favicon.png                  # Ikon chibi bulat resmi untuk favicon & Apple Touch Icon
  social-preview.webp          # Gambar Open Graph / Twitter Card (1200x630)
css/
  styles.css                   # Design system V6 (#080F20, #142238, #FFD600, #00D9FF)
js/
  main.js                      # Navigasi mobile, Kotak Ide, filter video, resize game, scroll reveal
game/
  index.html                   # Game Electronics Bird Challenge (8 level + 1 bos, 64 soal acak)
robots.txt                     # Konfigurasi crawler
sitemap.xml                    # Template sitemap (isi domain resmi setelah deploy)
vercel.json                    # Header keamanan & caching statis untuk Vercel
backup_v5/                     # Backup source code V5 asli (tidak ikut dideploy ke production)
```

---

## Menjalankan Secara Lokal

Karena game dimuat ke dalam `<iframe>` dari `game/index.html`, jalankan website menggunakan server HTTP lokal (bukan membuka file langsung lewat `file://`):

```bash
# Menggunakan Python 3
python -m http.server 4173

# Atau menggunakan Node.js
npx serve .
```

Lalu buka `http://localhost:4173` di browser.

---

## Panduan Deployment ke Vercel

Website ini adalah **static site murni** (HTML, CSS, JavaScript) tanpa proses build atau backend.

### Opsi 1: Deploy via Dashboard Vercel (Git / Drag & Drop)
1. Pastikan folder `backup_v5/` tidak ikut terunggah (sudah dikecualikan di `.vercelignore`).
2. Hubungkan repositori ke [Vercel](https://vercel.com), atau gunakan Vercel CLI.
3. Pada **Framework Preset**, pilih **Other** (Static + Serverless Functions di `/api`).
4. **Build Command**: kosongkan.
5. **Output Directory**: `.` (root folder).
6. *(Opsional)* Tambahkan Environment Variable `YOUTUBE_CHANNEL_ID` (mis. `UC...`) di Vercel Project Settings jika ingin melewati lookup handle `@electronicsmotion` otomatis pada `/api/youtube`.
7. Klik **Deploy**.

### Opsi 2: Deploy via Vercel CLI
```bash
npm i -g vercel
vercel
# Untuk production setelah preview disetujui:
vercel --prod
```

---

## Checklist Pasca-Deployment (SEO)

Setelah mendapatkan domain resmi dari Vercel (atau custom domain):
1. Tambahkan `<link rel="canonical" href="https://DOMAIN-RESMI-ANDA/">` dan `<meta property="og:url" content="https://DOMAIN-RESMI-ANDA/">` pada `index.html`.
2. Ganti `https://DOMAIN-RESMI-ANDA` pada `sitemap.xml` dan aktifkan baris `Sitemap:` pada `robots.txt`.
3. Perbarui URL absolut pada `og:image` dan `twitter:image` di `index.html` jika ingin menggunakan URL lengkap untuk crawler sosial media tertentu.

---

## Catatan Hak Cipta & Audio

- File musik latar lama pada V5 (`Angry_Birds_Theme_320k.mp3`) telah **dinonaktifkan dan dipindahkan ke `backup_v5/`** karena merupakan karya berhak cipta tanpa dokumen lisensi di repositori.
- Game **Electronics Bird Challenge** pada V6 menggunakan **efek suara dan musik latar chiptune orisinal berbasis Web Audio API** yang hanya aktif setelah interaksi pengguna serta dilengkapi tombol mute terpisah untuk **Suara** dan **Musik**.
