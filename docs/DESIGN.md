# AniList Web — Design Spec (untuk build Svelte)

Sumber desain: `anilist-web.figcraft` (FigCraft). Preview PNG: `preview/`.
Aplikasi acuan: project Flutter `Documents/flutter_project/anilist`.

## Ruang lingkup (penting)

Situs ini **katalog + jadwal + trailer**, bukan layanan streaming.

- Tidak ada login, tidak ada akun, tidak ada "Daftar Saya" / koleksi pribadi.
- Tidak ada pemutar episode. Tombol putar hanya untuk **trailer YouTube**.
- Halaman episode hanya catatan (judul, tanggal tayang, JST).
- Data dari Tenrai API (MyAnimeList). Poster di desain = placeholder warna.

## Token

| Token | Nilai | Pakai |
|---|---|---|
| `bg` | `#121314` | latar halaman |
| `surface` | `#18191B` | kartu, panel |
| `surfaceAlt` | `#202124` | tombol ghost, input, tab aktif |
| `border` | `#2A2C2F` | garis 1px |
| `primary` | `#3DD8C5` | aksi utama, link, penanda aktif |
| `primaryDeep` | `#0F7A70` | poster, hero, gradasi |
| `primarySoft` | `#14312F` | pill, chip aktif |
| `ink` | `#F4F4F5` | teks utama |
| `muted` | `#B0ABAB` | teks sekunder |
| `dim` | `#8E8A8A` | placeholder, label kecil |
| `gold` | `#FFC857` | skor + peringkat (satu-satunya aksen kedua) |
| `danger` | `#FF5C6C` | error (belum dipakai di desain) |

Radius: kartu 16, panel 16–20, tombol 12–16, chip = pill (tinggi/2), poster grid 14.
Spasi: skala 8 (8/12/16/24/32/40/64). Grid desktop: margin 100, konten 1240.

## Tipografi

- **Sora** — display & judul (600). Skala: 36 hero, 32 judul halaman, 27 mobile, 21–22 judul seksi, 19–20 judul kartu genre.
- **Nunito Sans** — isi & antarmuka (400/600/700/800). Skala: 17 lead, 15 body/tombol, 13 meta, 12 caption.
- Baris maksimum ±70 karakter. Teks sekunder selalu `muted` ke atas (kontras ≥4.5:1).

## Komponen (component set di FigCraft)

| Komponen | Varian | Properti |
|---|---|---|
| `AnimeCard / Poster` | 7 warna (Teal, Coral, Gold, Slate, Moss, Plum, Ink) | Title, Meta, Score, Initial |
| `AnimeCardCompact / Poster` | 7 warna (176×272) | Title, Meta, Score, Initial |
| `ResultRow / Tone` | 4 warna (944×136) | Title, Genres, Meta, Synopsis, Score, Initial |
| `Chip / State` | Default, Active (150×38) | Label |
| `Topbar / Nav` | Beranda, Jelajahi, Jadwal (1440×88) | Query |
| `MobileTab / Tab, State` | 4 ikon × Diam/Aktif (80×56) | — |
| `MobileHeader` | tunggal (390×88) | — |
| `MoodTile` | tunggal (190×104) | Mood, Genres |
| `GenreTile` | tunggal (295×112) | Genre, Count |
| `ButtonPrimary` / `ButtonGhost` | tunggal (236×52) | Label |

Aturan: jangan menduplikasi layer untuk hal yang berulang — pakai instance + properti.

## Layar

### Desktop 1440
1. **Beranda** — topbar; hero satu judul unggulan (pill "SEDANG TAYANG", judul, meta, sinopsis 2 baris, Skor MAL, tombol *Tonton trailer* / *Lihat detail*); rail "Sedang ramai" 5 kartu; "Pilih suasana" 6 tile; "Tayang hari ini" (5 baris) + "Peringkat minggu ini".
2. **Jelajahi** — judul + jumlah katalog; grid genre 4×2; 6 mood tile; rail tayang hari ini; catatan "tanpa akun".
3. **Cari & saringan** — rail saringan (kata kunci, genre, status, tahun), pill urutan, hasil sebagai **baris** (bukan grid) dengan skor + tombol trailer.
4. **Detail Anime** — band hero (poster, judul, judul Jepang, skor, sinopsis, status tamat, tombol trailer/MAL); sinopsis panjang; daftar episode; karakter; rekomendasi; galeri; sidebar: kartu trailer, informasi (8 fakta), genre.
5. **Jadwal Tayang** — papan 7 kolom (Sen–Min), kolom hari ini disorot, setiap slot: jam, judul, "Episode baru"; catatan konversi WIB (+2 jam).

### Mobile 390
1. **Beranda** — header logo + cari + jadwal; hero backdrop + judul + skor + tombol trailer/share; rail kartu (2 terlihat); chip suasana (geser); kartu "Tayang hari ini"; bottom nav pill.
2. **Jelajahi** — kolom cari; 8 chip genre (2 kolom); 6 chip suasana; 2 kartu tayang hari ini.
3. **Detail Anime** — header back/share; band poster kecil + info; chip genre; tombol trailer; sinopsis + "Selengkapnya"; kartu informasi (6 fakta); karakter; episode; trailer; "Coba juga".
4. **Jadwal** — strip hari (7 pill), daftar slot hari ini, catatan WIB, pratinjau besok.
5. **Cari** — kolom pencarian aktif + tombol hapus; chip saringan aktif; hitungan + urutan; grid 2 kolom.

## State yang belum digambar (buat saat implementasi Svelte)

- Memuat: skeleton kartu (bukan spinner penuh layar).
- Kosong: "Tidak ada judul untuk saringan ini — longgarkan satu filter." + tombol atur ulang.
- Error API: pesan jelas + "Coba lagi"; jangan menyembunyikan saringan yang dipilih.
- Hover/fokus keyboard: `surfaceAlt` + outline `primary` 2px, jarak 2px.
- Trailer: dialog/modal YouTube, tombol tutup jelas, fokus kembali ke pemicu.

## Aksesibilitas

- Kontras teks ≥4.5:1 (gold hanya untuk teks gelap `#121314`/`#3A2A08`).
- Target sentuh ≥44×44 di mobile.
- Tidak ada indikator aktif yang hanya mengandalkan warna teks: nav selalu punya garis/pil.
- Hormati `prefers-reduced-motion`; animasi hanya pada aksi pengguna.

## Catatan audit FigCraft

- Desktop 97 / Mobile 97 / Cover 76 (skor `design.audit`).
- Sisa temuan sengaja dipertahankan: border hero teal (menandai judul unggulan), stroke ikon di header, dan skala tipe 12/13/15/17/19/27/36/64 yang memang dipilih.
