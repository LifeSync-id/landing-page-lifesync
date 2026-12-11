---
name: LifeSync Landing Page
description: Clean, calm all-in-one daily tracker product site for LifeSync
colors:
  primary: "#316342"
  primary-dark: "#1e5031"
  primary-container: "#4a7c59"
  primary-fixed: "#b9efc5"
  on-primary: "#ffffff"
  on-primary-container: "#e1ffe5"
  on-primary-fixed: "#00210e"
  secondary: "#9a442d"
  secondary-dark: "#742814"
  secondary-container: "#fc9174"
  secondary-fixed: "#ffdbd2"
  on-secondary: "#ffffff"
  tertiary: "#356243"
  tertiary-container: "#4e7b5a"
  tertiary-fixed: "#bdeec7"
  surface: "#f6fbf5"
  surface-container-lowest: "#ffffff"
  surface-container-low: "#f0f5f0"
  surface-container: "#ebefea"
  surface-container-high: "#e5e9e4"
  surface-container-highest: "#dfe4df"
  on-surface: "#181d1a"
  on-surface-variant: "#414942"
  inverse-surface: "#2c322e"
  inverse-on-surface: "#edf2ed"
  outline: "#717971"
  outline-variant: "#c1c9bf"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 700
    lineHeight: 1.22
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.005em"
  label:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0.02em"
rounded:
  sm: "0.5rem"
  md: "0.75rem"
  lg: "1rem"
  xl: "1.5rem"
  2xl: "2rem"
  full: "9999px"
spacing:
  xs: "0.5rem"
  sm: "0.75rem"
  md: "1rem"
  lg: "1.5rem"
  xl: "2rem"
  2xl: "2.5rem"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 20px"
  button-primary-hover:
    backgroundColor: "{colors.primary-container}"
    textColor: "{colors.on-primary}"
  button-secondary:
    backgroundColor: "{colors.surface-container-low}"
    textColor: "{colors.primary}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "8px 14px"
  mindful-card:
    backgroundColor: "{colors.surface-container-lowest}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.lg}"
    padding: "24px"
  nav-shell:
    backgroundColor: "{colors.surface-container-low}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "4px 10px"
---

# Design System: LifeSync Landing Page

## Overview

**Creative North Star: "All-in-One Daily Companion"**

LifeSync Landing Page dirancang agar pengunjung langsung merasakan karakter LifeSync sebagai aplikasi pelacak keseharian serba-ada (*all-in-one tracker*) yang rapi, ramah, dan nyaman dilihat. Alih-alih tampilan SaaS gelap penuh neon atau gradient biru-ungu yang ramai, situs ini memakai latar hijau sangat muda yang adem, kartu putih bersih berbatas halus, dan susunan teks yang jelas supaya 6 fitur utama, keunggulan offline-first, dan bantuan AI yang ramah bisa langsung dipahami.

Pemisahan antar elemen mengandalkan lapisan warna terang yang lembut dan garis tepi tipis, bukan bayangan berat. Hijau forest memimpin tombol utama dan identitas brand, sementara aksen terracotta dipakai seperlunya saja untuk penanda penting.

**Key Characteristics:**
- Latar terang bernuansa hijau lembut dengan kontras teks gelap yang nyaman dibaca lama.
- Kartu putih rata dan bersih dengan garis tepi halus serta respon hover ringan.
- Satu keluarga font Plus Jakarta Sans yang konsisten di landing page, panel admin, dan aplikasi mobile.
- Area sentuh lega (minimal 44px), fokus keyboard jelas, dan dukungan reduced-motion bawaan.

## Colors

Palet ini memakai token warna kanonikal LifeSync yang segar, seimbang, dan mudah dibaca.

### Primary
- **Forest Green** (`#316342`): Warna utama untuk CTA primer, announcement bar, tombol bahasa aktif, dan focus ring.
- **Deep Forest** (`#1e5031`): Varian gelap untuk penekanan kontras tinggi dan status tekan.
- **Sage Green** (`#4a7c59`): State hover CTA primer dan warna border kartu saat disorot.
- **Soft Mint** (`#b9efc5`): Latar blok teks (`::selection`) dan aksen terang di atas permukaan hijau gelap.

### Secondary
- **Terracotta** (`#9a442d`): Aksen hangat sekunder untuk sorotan atau pembeda kontekstual yang dipakai hemat.
- **Soft Coral** (`#fc9174`) & **Warm Peach** (`#ffdbd2`): Warna container dan tint lembut pasangan sekunder.

### Tertiary
- **Leaf Green** (`#356243`): Variasi hijau pendukung untuk elemen sekunder dan ilustrasi fungsional.

### Neutral
- **Soft Sage Surface** (`#f6fbf5`): Latar utama halaman (`--surface`).
- **Clean White** (`#ffffff`): Permukaan kartu utama (`.mindful-card`) dan menu drawer mobile.
- **Sage Tint Tiers** (`#f0f5f0`, `#ebefea`, `#e5e9e4`, `#dfe4df`): Tingkatan latar sekunder untuk wadah navigasi, switcher bahasa, dan area pendukung.
- **Deep Charcoal** (`#181d1a`): Teks utama untuk judul dan isi paragraf.
- **Muted Slate** (`#414942`) & **Soft Gray** (`#717971`): Subjudul, deskripsi sekunder, dan metadata.
- **Sage Border** (`#c1c9bf`): Garis tepi kartu, pembatas halus, dan kontur kontrol.

### Named Rules
**The Green-First Restraint Rule.** Forest Green (`#316342`) memimpin aksi utama dan identitas; Terracotta (`#9a442d`) hanya dipakai seperlunya sebagai aksen pembeda, bukan warna latar penuh halaman.

**The No-Cold-Black Rule.** Gunakan Deep Charcoal (`#181d1a`) untuk teks utama dan Soft Sage Surface (`#f6fbf5`) untuk latar; hindari `#000000` murni atau abu-abu dingin yang kaku.

## Typography

**Display Font:** Plus Jakarta Sans (fallback: `ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif`)
**Body Font:** Plus Jakarta Sans (fallback: `ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif`)

**Character:** Modern, bersih, dan ramah di mata, cocok untuk headline yang tegas sekaligus teks penjelasan harian dan angka di simulasi aplikasi.

### Hierarchy
- **Display** (`700`, `2.25rem` / `36px`, line-height `1.22`, tracking `-0.03em`): Headline utama hero dan judul bagian besar.
- **Headline** (`600`, `1.5rem` / `24px`, line-height `1.33`, tracking `-0.02em`): Judul section dan penanda pilar fitur.
- **Title** (`600`, `1.125rem` / `18px`, line-height `1.35`, tracking `-0.01em`): Judul kartu fitur dan sub-bagian.
- **Body** (`400`, `1rem` / `16px`, line-height `1.5`, tracking `-0.005em`): Teks penjelasan utama; jaga panjang baris nyaman sekitar 60-72ch.
- **Label** (`600`, `0.75rem` / `12px`, line-height `1.33`, tracking `0.02em`): Teks tombol, switcher bahasa, dan label antarmuka.

### Named Rules
**The Tabular Numerals Rule.** Setiap angka perbandingan, harga, atau pratinjau metrik pada mockup memakai `.tabular-nums` (`font-variant-numeric: tabular-nums`) agar sejajar saat dibaca.

## Layout

Konten utama dibatasi pada kontainer `max-w-7xl` (`80rem`) dengan padding horizontal responsif `16px` (`px-4`), `24px` (`sm:px-6`), hingga `32px` (`lg:px-8`). Header tetap di atas (`fixed top-0`) dengan tinggi bar utama `72px` ditambah announcement bar `36px` pada layar desktop (`lg`).

Skala jarak mengikuti kelipatan 4px/8px (`8px`, `12px`, `16px`, `24px`, `32px`, `40px`). Tiap bagian halaman dimuat modular dari `sections/` dengan variasi susunan sesuai kebutuhan isi, bukan mengulang grid kartu yang sama di setiap bagian.

## Elevation & Depth

Tampilan mengutamakan **permukaan datar dengan lapisan warna halus dan border tipis** (`1px solid #c1c9bf`). Bayangan tetap sangat lembut (`rgba(24, 29, 26, ...)`) dan hanya menguat sedikit saat hover atau pada panel navigasi.

### Shadow Vocabulary
- **Tactile Rest** (`0 4px 20px -4px rgba(24, 29, 26, 0.04), 0 2px 6px -2px rgba(24, 29, 26, 0.02)`): Bayangan diam yang sangat tipis pada `.mindful-card`.
- **Tactile Hover** (`0 16px 36px -12px rgba(24, 29, 26, 0.08)`): Bayangan kartu saat hover disertai angkatan halus `translateY(-3px)`.
- **Primary Button Lift** (`0 8px 22px -6px rgba(49, 99, 66, 0.35)`): Bayangan tipis bernuansa hijau pada `.btn-interactive:hover`.
- **Ambient Drawer** (`0 20px 40px -15px rgba(24, 29, 26, 0.08)`): Bayangan panel menu mobile.

### Named Rules
**The Quiet Surface Rule.** Permukaan diam mengandalkan kontras warna (`#ffffff` di atas `#f6fbf5`) dan border tipis `#c1c9bf`; bayangan baru menonjol saat interaksi atau menu overlay.

## Shapes

Sudut membulat yang lembut dan terukur, tidak membuat semua elemen berbentuk kapsul penuh:
- **Tombol, kontrol, switcher bahasa, dan wadah nav:** sudut `12px` (`0.75rem`, `rounded-xl`), dengan sub-tombol di dalam switcher `8px` (`0.5rem`, `rounded-lg`).
- **Kartu fitur & modul konten:** `16px` hingga `24px` (`1rem`-`1.5rem`, `rounded-2xl` / `rounded-3xl`).
- **Bingkai mockup mobile & indikator bulat fungsional:** `32px` (`2rem`) atau bulat penuh seperlunya.

## Components

Komponen terasa ringan, jelas bisa diklik, dan tidak ramai hiasan.

### Buttons
- **Shape:** Sudut lembut (`12px` / `rounded-xl`), tinggi minimal `44px`.
- **Primary (`.btn-interactive`):** Latar Forest Green (`#316342`), teks putih (`#ffffff`), padding `8px 20px`, font weight `600`.
- **Hover / Focus:** Latar bergeser ke Sage Green (`#4a7c59`), naik `2px` dengan bayangan hijau halus, saat ditekan `scale(0.98)`; fokus keyboard memakai `outline: 2px solid #316342` offset `2px`.
- **Secondary (`.btn-secondary-interactive`):** Tint hijau tipis (`rgba(49, 99, 66, 0.10)`), border `rgba(49, 99, 66, 0.30)`, teks Forest Green (`#316342`).

### Cards / Containers
- **Corner Style:** `16px` (`rounded-2xl`).
- **Background:** Clean White (`#ffffff`) di atas Soft Sage Surface (`#f6fbf5`).
- **Shadow Strategy:** Tactile Rest saat diam, Tactile Hover saat disorot.
- **Border:** `1px solid #c1c9bf`, berubah ke `#4a7c59` saat hover.
- **Internal Padding:** `24px` (`p-6`).

### Navigation
- **Style:** Fixed top bar `72px` dengan grup tautan dalam wadah `Sage Tint` (`#f0f5f0`) berborder tipis dan sudut `12px`. Dilengkapi announcement bar `36px` di desktop dan drawer responsif di mobile.
- **Controls:** Switcher bahasa `ID`/`EN` (`min-h-[44px] min-w-[44px]`) dengan tombol aktif berlatar `#316342` teks `#ffffff`.

### Mindful Card (Signature Component)
- Kartu putih berborder `#c1c9bf` dengan transisi `cubic-bezier(0.16, 1, 0.3, 1)` berdurasi `0.3s` yang terangkat `3px` dan mempertegas border ke `#4a7c59` saat disorot.

## Do's and Don'ts

### Do:
- **Do** gunakan token CSS `:root` di `style.css` dan palet kanonikal di `tailwind-config.js` (`#316342`, `#f6fbf5`, `#9a442d`, `#181d1a`).
- **Do** pertahankan target sentuh minimal `44x44px`, `cursor: pointer`, dan fokus terlihat jelas pada seluruh tautan dan tombol.
- **Do** pakai bahasa Indonesia sehari-hari yang natural, ramah, dan langsung ke manfaat fitur nyata LifeSync.

### Don't:
- **Don't** menambahkan eyebrow pill badge generik di atas headline H1 atau titik status berdenyut yang tidak menandai kondisi nyata.
- **Don't** memakai gradient biru-ungu, glow berlebihan, atau mengubah semua tombol dan kartu menjadi kapsul penuh (`9999px`).
- **Don't** mencantumkan angka unduhan, testimoni palsu, atau klaim sertifikasi yang belum punya bukti nyata.
