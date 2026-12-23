// Situs ini dirender sepenuhnya di browser (CSR).
// Tidak ada SSR dan tidak ada prerender: Cloudflare Pages menyajikan
// index.html sebagai fallback untuk semua route.
export const ssr = false;
export const prerender = false;
export const csr = true;
