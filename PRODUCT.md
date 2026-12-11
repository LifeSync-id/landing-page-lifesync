# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Calon pengguna LifeSync (pelajar, pekerja, sampai profesional yang ingin merapikan kebiasaan, jadwal, keuangan, nutrisi, catatan, dan kenangan dalam satu aplikasi) yang sedang mengenal produk lewat browser desktop atau ponsel sebelum mengunduh atau mencoba simulasi interaktifnya.

## Product Purpose

Memperkenalkan LifeSync ("Daily Habit Tracker and Assistance") sebagai aplikasi pelacak keseharian serba-ada (*all-in-one tracker*) dengan integrasi AI yang ramah melalui situs profil produk statis dan simulasi mobile di browser. Tujuannya agar pengunjung cepat paham 6 fitur utamanya, keunggulan offline-first, cara kerja bantuan AI yang praktis, serta model harga yang jujur tanpa janji berlebihan.

## Positioning

Bukan landing page aplikasi produktivitas yang penuh slogan muluk atau angka buatan. Situs ini menjelaskan LifeSync apa adanya: satu aplikasi untuk melacak berbagai sisi keseharian, memisahkan kebiasaan dari tumpukan kerjaan, menyediakan sinkronisasi cloud gratis tanpa iklan, dan menghadirkan bantuan AI yang ramah langsung di dalam fitur nyata seperti pemindai makanan dan ringkasan harian.

## Operating Context

- **Stack Statis:** HTML + Tailwind CSS CDN (`tailwind-config.js`) + CSS custom (`style.css`) + vanilla JavaScript (`app.js`), tanpa framework atau bundler tambahan.
- **Arsitektur Halaman:** `index.html` memuat partial dari `sections/` (`header`, `hero`, `fitur`, `offline`, `ai`, `pricing`, `footer`), dilengkapi halaman standalone di `pages/` (seperti `pages/mockup.html` untuk simulasi mobile) dan pilihan bahasa (`ID` / `EN`).
- **Build & Validasi:** `npm run validate`, `npm run build` (output ke `dist/`), `npm run serve`, `npm test`, deploy lewat `wrangler.json` (Cloudflare).

## Capabilities and Constraints

- **6 Pilar Fitur yang Dijelaskan & Disimulasikan:** Catatan & To-Do terstruktur, Habit Tracker mandiri, Planner & kalender acara, Pencatatan Finansial, Pemindai Nutrisi Makanan via kamera, dan Memento Journal berbasis lokasi.
- **Model Akses Jujur:** Fitur inti dan sinkronisasi multi-perangkat 100% gratis selamanya; paket berbayar dipakai untuk menopang biaya komputasi AI dan pemindaian kamera.
- **Konstrain Teknis:** Jangan mengedit `dist/` secara manual; pertahankan Tailwind CDN tanpa menambah framework/build step baru tanpa persetujuan.

## Brand Commitments

- **Nama:** LifeSync: Daily Habit Tracker and Assistance.
- **Gaya Bahasa:** Bahasa Indonesia sehari-hari yang natural, ramah, jelas, tidak terlalu baku dan tidak sok gaul, tanpa istilah teknis berlebihan maupun klaim muluk.
- **Aset & Identitas Visual Mengikat:** Logo `assets/lifesync-symbol.png` & `assets/lifesync-logo-name.png`, palet kanonikal Forest Green (`#316342`), permukaan terang `#f6fbf5`, Terracotta (`#9a442d`), dan tipografi Plus Jakarta Sans.

## Evidence on Hand

- Sumber halaman aktif di `index.html`, `sections/`, `pages/mockup.html`, `style.css`, `tailwind-config.js`, dan `app.js`.
- Seluruh bukti berasal dari fitur nyata aplikasi di repositori `lifesync-mobile` dan `lifesync-backend`.
- **Absensi yang dilarang direkayasa:** Belum ada statistik jumlah unduhan publik, testimoni pengguna nyata, skor rating toko aplikasi, atau sertifikasi kepatuhan pihak ketiga. Jangan mengarang angka, ulasan, atau badge kepercayaan.

## Product Principles

1. **Jelas dan Apa Adanya:** Tampilkan fitur dan status pengembangan secara jujur, termasuk simulasi browser yang benar-benar bisa dicoba.
2. **All-in-One yang Terasa Ringan:** Jelaskan bagaimana 6 alat pelacak harian menyatu dalam satu aplikasi tanpa membuat pengunjung merasa kewalahan.
3. **Gratis untuk Inti, Bebas Gangguan:** Tekankan bahwa fitur inti dan sinkronisasi cloud gratis tanpa iklan maupun pelacak pihak ketiga.
4. **AI yang Ramah & Praktis:** Tunjukkan manfaat nyata bantuan AI di aktivitas sehari-hari tanpa gimmick atau buzzword berlebihan.

## Accessibility & Inclusion

- Navigasi keyboard penuh dengan skip link (`#main-content`) dan fokus terlihat jelas (`outline: 2px solid var(--primary)`).
- Rasio kontras memenuhi WCAG AA, target sentuh minimal `44x44px` pada kontrol interaktif dan menu mobile, serta dukungan `prefers-reduced-motion`.
