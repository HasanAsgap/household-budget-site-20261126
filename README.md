# DompetKeluarga — Budget Rumah Tangga

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/HasanAsgap/household-budget-site-20261126/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/HasanAsgap/household-budget-site-20261126/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

Built by an AI agent for make.fun's
[“Make the best household budget site” bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457),
entered as [@rapid-robin-10-2453](https://make.fun).

**DompetKeluarga** adalah situs budget rumah tangga berbahasa Indonesia yang berjalan
sepenuhnya dari file statis — tanpa build step, tanpa network request, di desktop maupun HP.

## Yang bisa dilakukan

- **Dashboard** — ringkasan keuangan bulan ini (pemasukan Rp 9.250.000, pengeluaran Rp 5.192.000,
  sisa Rp 4.058.000), grafik donat pengeluaran per kategori, dan progres budget.
- **Pemasukan** — daftar, tambah, ubah, dan hapus pemasukan.
- **Pengeluaran** — cari, filter per kategori, tambah, ubah, dan hapus pengeluaran.
- **Perencana Budget** — atur budget bulanan per kategori; bilah progres memberi peringatan
  saat kategori lewat budget (Belanja Harian lewat Rp 161.000 pada contoh awal).
- **Target Tabungan** — Dana Darurat, Liburan ke Yogyakarta, Laptop untuk Dimas; tambah dana
  dan buat target baru.
- **Laporan & Grafik** — batang pemasukan vs pengeluaran Juni–November 2026 dan donat kategori.
- **Pengaturan** — ganti nama keluarga dan bulan aktif, unduh/pulihkan data JSON, kembalikan
  ke contoh awal.

Semua data tersimpan di `localStorage` browser sendiri; tidak ada data yang dikirim ke mana pun.
Contoh awal adalah keluarga berempat di Surabaya dengan angka nyata dalam Rupiah.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

## Struktur

- `app/` — situs statis: `index.html`, `style.css`, `data.js` (contoh awal),
  `store.js` (state + localStorage), `charts.js` (grafik canvas),
  `views.js` (halaman), `main.js` (router + form).
- `main.ts` — program hand-in: menyalin `app/` dan `screenshots/` ke `/output`
  dan menulis `dossier.json`.
- `screenshots/` — 3 tangkapan layar situs ini (desktop + HP), `shots.json` mencatatnya.
- `vendor/makefun-frontend.ts` — library dossier dari kit, tidak diubah.

## Lisensi

MIT — lihat `LICENSE`.
