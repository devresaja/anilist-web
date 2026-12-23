# Tugas: slicing desain FigCraft → SvelteKit (project di folder ini)

Kamu bekerja di `C:\Users\aryar\Documents\anilist-svelte` (Sudah di-commit, SvelteKit 3 +
Svelte 5 runes, CSR murni untuk Cloudflare Pages).

Tujuan: ubah skeleton di `src/routes/*` menjadi UI jadi, persis desain FigCraft. Jangan
mengubah konsep produk.

## Produk (jangan dilanggar)

- Ini **katalog + jadwal + trailer**, bukan streaming.
- Tidak ada login, tidak ada "Daftar Saya"/koleksi, tidak ada pemutar episode.
- Tombol putar hanya untuk **trailer YouTube** (buka dialog/modal, fokus kembali ke pemicu).
- Semua data lewat `src/lib/api/*` (Jikan). Halaman sudah punya load function yang jalan;
  jangan ganti ke mock atau menambah dependensi baru tanpa alasan kuat.

## Sumber desain — pakai FigCraft MCP, jangan menebak dari screenshot

File: `C:\Users\aryar\Documents\anilist-web\anilist-web.figcraft` (root yang diizinkan MCP:
`C:\Users\aryar\Documents`).

Alur yang diminta: jalankan prompt MCP FigCraft **`implement_design`** (lihat
`prompts/list` di server `figcraft`), lalu baca layer dengan `design_context` / `get_node`.
Kalau prompt itu tidak tersedia di sesi kamu, tetap pakai `get_node` + `design_context`
langsung (itu inti "implement_design": desain → kode, bukan modal SS).

| Layar | Desktop (1440) | Mobile (390) |
|---|---|---|
| Beranda | `figcraft://node/459` | `figcraft://node/1355` |
| Jelajahi | `figcraft://node/703` | `figcraft://node/1496` |
| Cari & saringan | `figcraft://node/888` | `figcraft://node/1778` |
| Detail anime | `figcraft://node/1021` | `figcraft://node/1578` |
| Jadwal tayang | `figcraft://node/1180` | `figcraft://node/1684` |
| Design system | `figcraft://node/111` | — |

Spesifikasi teks lengkap: `design/DESIGN.md`. Render PNG: `design/preview/*.png`.
Kalau MCP FigCraft tidak tersedia sama sekali di sesi kamu, bilang di laporan dan pakai
PNG + DESIGN.md sebagai acuan.

## Komponen yang harus dibangun (satu file per komponen di `src/lib/components/`)

`Topbar` (nav Beranda/Jelajahi/Jadwal + kolom cari + shortcut Ctrl/Cmd K),
`MobileHeader`, `MobileTab` + `BottomNav`, `AnimeCard`, `AnimeCardCompact`, `ResultRow`,
`Chip`, `MoodTile`, `GenreTile`, `Button` (primary + ghost), `SectionHeader`,
`ScorePill`, `PosterArt` (placeholder 7 warna bila `anime.poster` null), `TrailerDialog`.

Aturan teknis:

- Svelte 5 runes: `$props()`, `$state()`, `$derived()`. Tidak ada `export let`.
- CSS per komponen pakai token dari `src/app.css` (`var(--primary)`, `var(--t-card)`, …).
  Jangan hardcode hex baru; kalau butuh warna, ambil dari token.
- Breakpoint: desktop ≥1024px, mobile <1024px. Navigasi desktop = topbar, mobile =
  bottom nav pill (68px, `env(safe-area-inset-bottom)`).
- Poster asli dipakai bila ada; `PosterArt` hanya fallback warna + inisial.
- Saringan Cari tetap disimpan di URL (`?q=&genres=&status=&year=&score=&order=&page=`).
- Trailer: `youtube-nocookie.com`, dialog `<dialog>` native atau setara, ESC menutup.

## State wajib (yang di desain belum digambar)

- Loading: skeleton kartu (bukan spinner satu layar).
- Kosong: "Tidak ada judul untuk saringan ini — longgarkan satu filter." + tombol atur ulang.
- Error API: pesan jelas + "Coba lagi", saringan yang dipilih tidak hilang.
- Hover/fokus: `var(--surface-alt)` + outline `var(--primary)` 2px jarak 2px.
- `prefers-reduced-motion` dihormati (sudah ada di app.css, jangan dilanggar).

## Definition of done

1. `npm run check` 0 error, `npm run build` sukses.
2. Semua 5 route responsif, terlihat sama dengan `design/preview/*.png` pada 1440 dan 390.
   Verifikasi pakai `compare_design` FigCraft (capture build lalu bandingkan dengan frame);
   laporkan layer yang masih beda kalau ada.
3. Screenshot hasil di `design/impl/` (desktop + mobile per layar) untuk review manusia.
4. Tidak ada `console.error`, tidak ada fetch gagal saat jaringan normal.
5. Commit di branch `feat/slice-ui` dengan pesan jelas, lalu ringkas apa yang dibuat +
   apa yang belum (mis. data episode kosong dari Jikan untuk judul tertentu).

Kerjakan bertahap: mulai dari `+layout` (Topbar + BottomNav + shell), lalu Beranda, lalu
Jelajahi, Cari, Jadwal, terakhir Detail. Setelah setiap layar, jalankan `npm run check`
dan lihat hasilnya di browser sebelum lanjut.
