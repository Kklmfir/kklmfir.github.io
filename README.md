# Portofolio — Keefi Almer Firdaus

Situs portofolio statis (HTML/CSS/JS murni, tanpa build step). Satu basis kode,
disajikan dari tiga alamat:

| Alamat | Peran |
| --- | --- |
| <https://almerkeefi.my.id/> | **Domain utama** — alamat resmi (`rel="canonical"`, `og:url`, dan `sitemap.xml` menunjuk ke sini) |
| <https://almerkeefi.vercel.app/> | Deployment Vercel: pemantauan traffic (Web Analytics) & pengaturan proyek |
| <https://kklmfir.github.io/> | Cadangan dari repositori GitHub, dipakai bila Vercel/domain bermasalah |

## Aturan tautan

Supaya pengunjung tidak terlempar antar-alamat:

1. Semua tautan internal **relatif** (`#profile`, `#contacts`, `style.css`, …).
   Jangan pernah menulis `https://almerkeefi.my.id/#profile` atau URL mirror
   absolut di dalam halaman.
2. Metadata yang memang wajib absolut (`canonical`, `og:url`, sitemap) hanya
   boleh menunjuk ke domain utama.
3. `script.js` punya *self-link guard* yang mengubah tautan absolut ke salah
   satu mirror menjadi tautan relatif saat halaman dimuat — jaring pengaman,
   bukan alasan untuk menulis URL absolut.

## Bahasa (ID / EN)

Teks Indonesia adalah default di HTML, jadi halaman tetap terbaca penuh tanpa
JavaScript. `i18n.js` menerjemahkan lewat atribut `data-i18n`,
`data-i18n-html`, `data-i18n-content` (meta), dan `data-i18n-aria`.

Aturan pemilihan bahasa:

| Sinyal | Hasil |
| --- | --- |
| Pilihan manual pengunjung (`localStorage`) | selalu menang |
| Di Indonesia **atau** bahasa browser Indonesia | Indonesia |
| Bukan Indonesia **dan** bahasa browser bukan Indonesia | Inggris |

Negara IP diambil dari `ipwho.is` (CORS terbuka, di-cache per sesi). Kalau lokasi
tidak terdeteksi, bahasa browser dipakai; tanpa sinyal apa pun jatuh ke Inggris.
Tombol bahasa ada di kanan navigasi (desktop) dan di samping tombol menu (mobile).

Menambah teks baru: tambahkan kunci di **kedua** bahasa pada `translations.js`,
lalu beri `data-i18n="kunci"` pada elemen. `node -e` cek cepat keseimbangan kunci:

```bash
node -e "global.window={};require('./translations.js');const d=window.PORTFOLIO_I18N;const a=Object.keys(d.id),b=Object.keys(d.en);console.log(a.length,b.length,a.filter(k=>!(k in d.en)),b.filter(k=>!(k in d.id)))"
```

## Lapisan blur

Semua nilai terkumpul sebagai token di `style.css` (`--header-alpha`,
`--header-blur`, `--drawer-alpha`, `--drawer-blur`, `--btt-alpha`, `--btt-blur`).
Angka opasitas yang dipakai: header **80%**, drawer **87,5%**, tombol kembali ke
atas **55%**. Blur-nya sendiri (`backdrop-filter`) tetap penuh; opasitas hanya
mengatur seberapa pekat lapisan warna di atas konten yang diburamkan.

## Analytics

`vercel-analytics.js` memuat `/_vercel/insights/script.js` milik Vercel dengan
satu request saja (tanpa probe `HEAD`). Host yang jelas non-Vercel
(`*.github.io`, localhost) dilewati tanpa request; kegagalan muat di host lain
ditangani lewat `onerror`. Tidak ada `node_modules` yang perlu di-deploy.

## Preview sosial (Open Graph)

`og-image.png` (1200×630) dipakai semua platform lewat `og:image` dan
`twitter:image`. Semua teks di dalamnya sengaja dibatasi ≤ 590 px dari pusat
supaya tetap utuh saat WhatsApp/Instagram memotong gambar ke 1:1 (630×630).
Skrip pembuatnya: `tools/make-og-image.py`.

Setelah mengubah metadata, paksa platform mengambil ulang cache:

- Facebook/LinkedIn/WhatsApp: <https://developers.facebook.com/tools/debug/>
- Twitter/X: <https://cards-dev.twitter.com/validator>
- Telegram: kirim ulang link ke `@WebpageBot`

## Struktur

```
index.html            halaman tunggal (semua seksi)
style.css             design token + layout + komponen + responsif
script.js             drawer mobile, scroll spy, self-link guard, back-to-top
vercel-analytics.js   loader analytics
robots.txt            aturan crawler + deklarasi sitemap
sitemap.xml           peta situs (domain utama)
og-image.png          gambar preview sosial 1200x630
apple-touch-icon.png  ikon iOS 180x180
favicon.svg           ikon situs
tools/make-og-image.py  generator og-image + apple-touch-icon
```

## Menjalankan lokal

```bash
python -m http.server 8080
# buka http://localhost:8080/
```

## Kontak

- GitHub: <https://github.com/Kklmfir/>
- Email: almerkeefi@gmail.com

