# Satu Data Tulungagung — Executive Dashboard

Dashboard eksekutif interaktif untuk memvisualisasikan data publik **Pemerintah Kabupaten Tulungagung** yang bersumber dari [Open Data Tulungagung](https://opendata.tulungagung.go.id).

## 🌐 Live Demo

Akses dashboard di: **https://ariosetyoanggoro-art.github.io/satudata/**

## ✨ Fitur

- 📊 **4 Visualisasi Chart** — Distribusi kategori, proporsi, format file, timeline
- 📋 **Tabel Lengkap** — 146+ dataset dengan search & filter kategori
- 🏢 **Grid Organisasi** — Semua OPD kontributor
- 🔍 **Modal Detail** — Klik untuk lihat metadata, deskripsi, & download resource
- ⬇️ **Export CSV** — Download seluruh data ke CSV
- 📱 **Responsive** — Desktop, tablet, mobile
- 🔄 **Auto-Update** — Data diperbarui otomatis setiap hari via GitHub Actions

## 📡 Sumber Data

Data diambil dari CKAN API:
```
https://opendata.tulungagung.go.id/api/3/action/package_search?rows=200
```

## 🛠️ Teknologi

- HTML, CSS, JavaScript (Vanilla)
- Chart.js
- GitHub Pages + GitHub Actions (CI/CD)
