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

## Analytics

`vercel-analytics.js` memuat `/_vercel/insights/script.js` milik Vercel setelah
probe `HEAD` berhasil. Di GitHub Pages endpoint itu 404, sehingga loader berhenti
diam-diam (tanpa error console). Tidak ada `node_modules` yang perlu di-deploy.

## Struktur

```
index.html            halaman tunggal (semua seksi)
style.css             design token + layout + komponen + responsif
script.js             drawer mobile, scroll spy, self-link guard, back-to-top
vercel-analytics.js   loader analytics
robots.txt            aturan crawler + deklarasi sitemap
sitemap.xml           peta situs (domain utama)
favicon.svg           ikon situs
```

## Menjalankan lokal

```bash
python -m http.server 8080
# buka http://localhost:8080/
```

## Kontak

- GitHub: <https://github.com/Kklmfir/>
- Email: almerkeefi@gmail.com

