# AniList Web

AniList Web is a catalogue, schedule and trailer browser for anime fans. Explore titles, filter the catalogue, check what airs this week, and watch official trailers without leaving the page.

This repository is the new **SvelteKit web client**. It is separate from the earlier Flutter mobile and web app: same idea, rebuilt for the browser with a modern stack and the public Tenrai API.

There is no account system, no personal list and no episode player. Trailers open from YouTube; episode entries are catalogue notes with links to MyAnimeList.

## Preview

| Beranda | Cari | Jadwal |
|---|---|---|
| ![Beranda desktop](assets/impl/01-beranda-desktop.png) | ![Cari desktop](assets/impl/03-cari-desktop.png) | ![Jadwal desktop](assets/impl/05-jadwal-desktop.png) |

| Beranda mobile | Detail mobile | Jadwal mobile |
|---|---|---|
| ![Beranda mobile](assets/impl/06-beranda-mobile.png) | ![Detail mobile](assets/impl/08-detail-mobile.png) | ![Jadwal mobile](assets/impl/09-jadwal-mobile.png) |

More screenshots: [`assets/impl`](assets/impl) (implementation) and [`assets/preview`](assets/preview) (design renders).

## Features

- **Beranda** — featured title, trending rail, mood shortcuts, today's schedule and a weekly ranking.
- **Jelajahi** — genre grid, mood shortcuts and what is airing today.
- **Cari** — keyword search with genre, status, year and score filters. Filters live in the URL, so results can be shared.
- **Detail anime** — synopsis, facts, episodes, characters, recommendations, gallery and an official trailer dialog.
- **Jadwal tayang** — seven-day broadcast board on desktop, day strip with a tomorrow preview on mobile. Times are JST with a WIB note.
- **Responsive layout** — desktop topbar, mobile header and fixed bottom navigation.
- **Complete states** — card skeletons while loading, a helpful empty state, and retryable API errors without losing the selected filters.
- **English and Indonesian** — English is the default; the language switch in the header persists the choice in `localStorage`.
- **Accessible interactions** — visible keyboard focus, native dialogs with ESC and focus return, and `prefers-reduced-motion` support.
- **Real posters and galleries** — images come from MyAnimeList through Tenrai; a colour placeholder is used only when an image is missing.

## Tech Stack

- [Svelte 5](https://svelte.dev/) with runes
- [SvelteKit 3](https://svelte.dev/docs/kit)
- TypeScript
- [Vite](https://vite.dev/)
- [`@sveltejs/adapter-static`](https://svelte.dev/docs/kit/adapter-static) with SPA fallback
- [Fontsource](https://fontsource.org/) — Sora and Nunito Sans

## Tools

- [GitHub](https://github.com/) — version control
- [FigCraft](https://figcraft.app/) — UI design and design handoff
- [npm](https://www.npmjs.com/) — package manager

## Third-Party Integrations

- [Tenrai API](https://api.tenrai.org/documentation) — public, unofficial MyAnimeList catalogue API (Jikan v4 schema)
- [MyAnimeList](https://myanimelist.net/) — catalogue data and image CDN
- [YouTube](https://www.youtube.com/) — official trailer embeds via `youtube-nocookie.com`

> [!NOTE]
> Tenrai is free and needs no key for public use. Its public limit is 4 requests/second and 120 requests/minute per IP. This client queues requests and caches responses for 10 minutes.

## Development Guide

> [!IMPORTANT]
> This is a personal project. Tenrai is an unofficial API in beta, so catalogue data and availability follow the upstream source. Do not put a Tenrai server key in browser code.

### Requirements

- [Node.js 22](https://nodejs.org/) or newer
- npm

### Step

1. #### Clone the repository

   ```sh
   git clone <repository-url>
   cd anilist-web
   ```

2. #### Install dependencies

   ```sh
   npm install
   ```

3. #### Start the development server

   ```sh
   npm run dev
   ```

   The app runs at `http://localhost:5173`.

4. #### Check types and build

   ```sh
   npm run check
   npm run build
   ```

   `npm run build` writes a static site to `build/`.

5. #### Preview the production build

   ```sh
   npm run preview
   ```

### Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Vite development server |
| `npm run check` | Run svelte-check and TypeScript |
| `npm run build` | Build the static site into `build/` |
| `npm run preview` | Preview the production build locally |

## Project Structure

```text
src/
  app.css                  design tokens
  app.html                 HTML shell
  lib/
    api/client.ts          Tenrai client, queue, cache and retry
    api/anime.ts           endpoint mapping and models
    api/settle.ts          non-throwing load results
    i18n.svelte.ts         English/Indonesian copy and locale state
    components/            navigation, cards, filters, dialogs
    utils/                 formatting and mood mappings
    types.ts               UI models
  routes/
    +layout.svelte         app shell
    +page.svelte           Beranda
    jelajahi/              Jelajahi
    cari/                  Cari & saringan
    anime/[id]/            Detail anime
    jadwal/                Jadwal tayang
assets/
  impl/                    implementation screenshots
  preview/                 design renders
docs/
  DESIGN.md                design specification
  slice-brief.md           design handoff brief
static/
  _redirects               Cloudflare Pages SPA fallback
```

## Data Source

The browser talks to `https://api.tenrai.org/v1` directly.

| Feature | Endpoint |
|---|---|
| Home | `/seasons/now`, `/top/anime` |
| Schedule | `/schedules?filter=<day>` |
| Genres | `/genres/anime?filter=genres` |
| Search | `/anime` with `q`, `genres`, `status`, `min_year`, `max_year`, `min_score`, `order_by` |
| Detail | `/anime/{id}/full`, `/episodes`, `/characters`, `/recommendations`, `/pictures` |

Requests are serialized with a short gap and cached in memory. `429` responses are retried once after the `Retry-After` delay. SFW filtering is enabled and explicit genres are excluded.

## Deploy to Cloudflare Pages

1. Push the repository to GitHub.
2. Open Cloudflare Dashboard → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Select the repository and branch.
4. Use these build settings:
   - **Framework preset**: None
   - **Build command**: `npm run build`
   - **Build output directory**: `build`
   - **Node version**: 22
5. Deploy. No environment variables are required.

`adapter-static` writes `build/index.html`, and `static/_redirects` is copied with:

```text
/*    /index.html   200
```

That keeps routes such as `/anime/52991` working after a refresh. Direct uploads can use the contents of `build/`.

## Design

The UI was designed in FigCraft and implemented against the design specification in [`docs/DESIGN.md`](docs/DESIGN.md).

- Teal `#3DD8C5` is used for primary actions and active states.
- Gold `#FFC857` is reserved for scores and ranks, always with dark text.
- Sora is used for headings and Nunito Sans for body copy.
- Poster placeholders use seven tones from `app.css`.

## Notes

- Tenrai is not affiliated with MyAnimeList. Catalogue data and images belong to their respective owners.
- `/schedules` does not expose the current episode number, so the schedule says "Episode baru".
- Some titles have no episode list in Tenrai; the detail page explains this and links to MyAnimeList.
- Gallery images come from `/pictures`. When none are available, clickable placeholder tiles remain.
