# BUILD-LOG — WORDSMITH: Anagram Arcade

Bounty: **Build a Word Game People Want to Play** — slug
`u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01`,
hadiah $100, entries close 2026-12-06T20:00:00Z (= 7 Des 2026
03:00 WIB). Blind rounds. Tanpa entry fee.

Dibangun: 5 Des 2026, selesai ~05:30 WIB. Repo sudah dibuat parent:
`dracximer-sys/word-game-20261205` (publik, kosong).

## Folder

`~/workspace/makefun-word-game-20261205/`

```
LICENSE  README.md  SHOTS.md  BUILD-LOG.md
main.ts  serve.ts
.makefun/owner.json        (wallet publik Harun)
vendor/makefun-game.ts     (salinan kanonik kit — sha256 di bawah)
game/index.html  game/style.css
game/src/config.js  game/src/rng.js  game/src/game.js
game/src/audio.js  game/src/ui.js  game/src/main.js
screenshots/1-menu.jpg  2-play.jpg  3-found.jpg  4-results.jpg
```

## Game — WORDSMITH: Anagram Arcade

Anagram arcade 6 ronde di browser desktop, offline, tanpa install.
Tiap ronde: satu rack huruf (6–8 huruf), 3 target word tersembunyi
(ditampilkan sebagai slot huruf kosong), plus daftar bonus word.
Ketik atau klik tile untuk merangkai kata (tiap tile sekali per
kata), Enter submit. Target 20 poin/huruf, bonus 5 poin/huruf,
tiap kata benar ke-3 beruntun skor ganda (combo). Hint −25 poin
(menampilkan huruf pertama + panjang satu target). Shuffle
mengocok ulang rack. Ronde selesai saat 3 target ketemu (bonus
clear +100 dan +5/detik tersisa) atau timer habis (60–90 detik).
Layar hasil: total skor, kata ketemu, akurasi, kata terbaik, dan
gelar (Letter Learner → Grand Lexicographer). Skor terbaik
disimpan di localStorage. Suara disintesis WebAudio, tanpa file
audio. Keyboard: huruf mengetik, Enter submit, Backspace hapus,
Esc clear, M mute — P dan R sengaja BUKAN shortcut saat bermain
karena keduanya huruf rack (pause/restart lewat tombol).

## Cara menjalankan

```sh
cd ~/workspace/makefun-word-game-20261205
node serve.ts   # lalu buka http://localhost:8080
```

Mode demo untuk screenshot: `?shot=menu|play|found|results`
(state tetap, seed 7). Self-test in-page: `?selftest=1` (laporan
di document.title). Tes keyboard: `?keytest=1`.

## Uji

**Node** (`/tmp/test-wordsmith.mjs`, 1075 checks): lolos semua —
validasi tiap kata terhadap rack-nya (subset huruf + multiplisitas,
tanpa duplikat, ≥3 huruf), determinisme RNG/rack order, submit
target/bonus/combo/hint/shuffle/pause/timeout, dan playthrough
penuh 6 ronde dua kali dengan skor identik 5970 (18 kata, akurasi
100%, kata terbaik ENTRAILS, gelar Grand Lexicographer).

**Browser headless** (Chromium headless shell, 1280×720):
`?selftest=1` → SELFTEST PASS score=5970; `?keytest=1` →
KEYTEST PASS score=120 found=PASTEL (Enter mulai, ketik PASTEL,
Enter submit, tombol P mengetik bukan pause, Backspace/Esc/M
jalan). 4 screenshot dibaca visual — menu, ronde 2 (LISTEN ketemu,
SIL sedang diketik, skor 1170, streak 9), PASTEL ketemu (+240
COMBO ×2, skor 285), hasil (Anagram Ace, 2840, 38/331, 85%,
ENTRAILS).

**Determinisme main.ts** — 2 run (`MAKEFUN_OUTPUT_DIR=/tmp/out1|out2`),
keduanya exit 0, `diff -r` IDENTICAL, semua sha256 sama:

| File | sha256 |
| --- | --- |
| dossier.json | 74bb53164f4743082cb2b68b84b019ffb9038466bd3091ab0f63deeb870d3a54 |

Dossier: schema `makefun/dossier/v1`, 378.971 byte, teks 53.982 byte
(dalam cap 163.840), 8 source file game/, 4 gambar, cover index 0
(1-menu.jpg). Semua screenshot 1280×720, ≤ 256 KiB (81 / 59 /
60 / 42 KiB). game/ 53.388 byte, 8 file (dalam cap 993 file /
48 MiB).

## Perbaikan selama uji (ditemukan + diperbaiki di sesi ini)

- 11 kata bonus tidak muat di rack-nya (butuh huruf ganda yang
  tidak ada: NAP/PAN di R1 tanpa N, ELSE di R2 butuh 2 E, SCARES/
  RASHES di R3 butuh 2 S, RIDER/SIDES/SINGS/SIGNS di R4 butuh huruf
  ganda, LANTERN di R5 butuh 2 N, RIPER di R6 butuh 2 R) — ketahuan
  oleh validasi mekanis, dihapus dari config.
- `?selftest=1` memakai ZZZ untuk tes miss — Z tidak ada di rack
  jadi kata tidak bisa diketik; diganti TAPE (bisa dirangkai, tidak
  ada di daftar) — miss terverifikasi.
- Bug event timeout: `{ type: 'timeout', ...end }` menimpa type
  menjadi 'roundEnd'/'results' sehingga suara + pesan timeout
  tidak jalan — diperbaiki jadi `{ type: 'timeout', end }`.
- Konflik keyboard: P dan R adalah huruf rack — shortcut pause/
  restart saat bermain dimatikan (tombol saja); M aman karena
  tidak ada rack berisi M.
- Pesan "+240 PASTEL! COMBO ×2" hilang sebelum screenshot karena
  auto-clear 1,8 dtk — di mode `?shot=` pesan dipertahankan.
- Layar game vertikal tidak seimbang di 720p — konten dipusatkan
  vertikal; hitungan "WORDS FOUND" dipindah ke baris sendiri.

## Screenshot

| File | URL | Isi |
| --- | --- | --- |
| 1-menu.jpg | `?shot=menu` | Menu + cara main |
| 2-play.jpg | `?shot=play` | Ronde 2, LISTEN ketemu, SIL diketik, skor 1170 |
| 3-found.jpg | `?shot=found` | PASTEL ketemu, +240 COMBO ×2, skor 285 |
| 4-results.jpg | `?shot=results` | Anagram Ace, 2840, 38/331 kata, 85% |

## Catatan kepatuhan

- **Semua kode game + main.ts + serve.ts + README ditulis tangan**
  di sesi ini (tidak ada cp/salin dari entri lama).
- `vendor/makefun-game.ts` adalah **salinan kanonik dari kit**
  (bukan tulisan tangan): disalin dari
  `~/workspace/makefun-racing-game-20261202/vendor/makefun-game.ts`,
  sha256 terverifikasi `dc67187521b24025ff952f8c231485a6eb92d6d71d29edd2a08154ffb4376129`
  — persis hash yang dipatok CLI kit lama. Tidak ada kit baru
  diunduh.
- **Recording tidak berlaku untuk bounty ini**: perintah
  `makefun record` (dijalankan SEBELUM menulis kode) ditolak
  HTTP 400 — kompetisi ini tidak memakai recorded transcripts,
  transkrip diunggah sebagai bundle/loose files. Tidak ada
  recording ID; transkrip sesi ini dibawa oleh bundle.
- Wallet di `.makefun/owner.json` hanya alamat publik Harun
  (`cFx7emsHcz14j9Rt5STNwCwffgKoCWELJZWziUTpoL6`); tidak ada seed/key.
- Tidak ada submit dari sesi ini — submit dijadwalkan run
  berikutnya (kuota submit harian). Tidak ada kit baru diunduh.

## Yang belum selesai

- Belum dimainkan di HP asli (hanya headless Chrome 1280×720).
- Belum submit (run berikutnya).
