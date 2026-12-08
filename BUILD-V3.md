# BUILD-V3 — THROUGH (best-soccer-game-20261207-1600)

Builder: subagent session 67ab93bb (Muse Spark, model default sesi ini, satu model sepanjang build).
Perintah: koordinator, 8 Des 2026 ~14:50 WIB — bangun v3 sebagai FULL REWRITE segar dari nol.
Selesai: 8 Des 2026 ~16:05 WIB (R3 17:00 WIB, bounty tutup 23:00 WIB).
JANGAN submit dari sini — submit urusan koordinator (gerbang + bundle + submit).

## Anchor

`makefun anchor 33b8ed5ea2acacb31dba71e41bb82e701cb4faf2 round 34637642`
(kit-init dijalankan di repo kosong, sebelum file apa pun ditulis.)

## Desain v3 — "THROUGH" (satu variabel vs v2)

Mekanik baru: umpan terobosan (through pass). Tekan X/K/klik: bola dimainkan
ke RUANG di depan rekan yang sedang berlari, sepanjang lane emas bercahaya
11px + arrowhead 28px. Bila lane melewati garis pertahanan (≥2 bek RED
tertinggal saat operan dilepas) → SPLIT: penerima dapat boost lari 1,45× +
1v1 lawan kiper. Judul: THROUGH.

Game lengkap (dimainkan, bukan mockup): 5v5 open play full-pitch, 2 menit
real-time = 90:00 simulasi, kickoff → gol → kickoff ulang → FULL TIME.
WASD gerak (pemain ber-ring emas = yang dikontrol; auto-switch ke penerima),
X/K/klik through pass, Space tahan = power + lepas = shoot (arah mouse),
Shift sprint (stamina, pulih saat menguasai bola), P pause, R restart.
AI RED: menekan pembawa bola, garis pertahanan 3 bek, kiper tracking bola,
menyerang balik setelah intersep (dan bisa mencetak gol). Peluit + sorakan
crowd prosedural (Web Audio, tanpa file audio).

Perbaikan TERBESAR vs v2: open play penuh + passing (kelemahan konvergen v2:
"set-piece saja, tanpa passing/open play") dengan pemain HUMANOID yang sama
(kepala, torso, lengan, kaki, sepatu, nomor punggung) dalam pose aksi —
pengoper menendang, penerima berlari, bek setengah berbalik, kiper menyelam
horizontal, selebrasi lengan terangkat. Kiper kit KUNING (beda dari kedua
tim — pelajaran v2). Crowd 140px = 17,5% tinggi frame (≤25% — pelajaran v2).

## Screenshot (4, deterministik via ?shot= — satu sekuens gol + hasil akhir)

| # | File | State | Skor | Jam | md5 |
|---|---|---|---|---|---|
| 1 | 01-cover.jpg | COVER = momen gol dari through pass | BLU 2–1 RED | 34:24 | f729ed3bf87b023c475b32a2a229174a |
| 2 | 02-buildup.jpg | build-up, lane preview ke RUANG KOSONG belakang garis RED | BLU 1–1 RED | 34:12 | 56c97770446cb6db741fffe7e0459b2d |
| 3 | 03-split.jpg | THE SPLIT, #9 lewati garis + 1v1 lawan kiper | BLU 1–1 RED | 34:18 | 433f1c6ab9a801934903ec1c5eec6d47 |
| 4 | 04-fulltime.jpg | FULL TIME, assists 2 | BLU 2–1 RED | 90:00 | 09387d6d7ca3562ad53ef37b89878d34 |

Semua 1280×800, JPEG ~130–142 KB (< 256 KiB). Cover: bola DI DALAM jala
kanan (x=1170, ≤1180), lane emas masih terlihat dari #10 ke titik finish #9,
#9 selebrasi di kotak penalti, #10 lengan terangkat di tengah, kiper kuning
menyelam ke arah SALAH (kepala ke kiri, bola kanan-bawah di jala), 2 bek RED
tertinggal di belakang lane, banner GOAL! (76px, ≤90px) + confetti + crowd
berdiri, kedua gawang terlihat, scoreboard THROUGH / BLU 2–1 RED / 34:24.
BUKAN 0–0, BUKAN layar judul, BUKAN set-piece.

## Cek 300px (WWAJIB, dilakukan sebelum lapor — semua LOLOS)

Downscale 300×188 dari keempat shot, dibaca visual:
- Cover: scoreboard + skor + jam terbaca; GOAL! terbaca; lane emas terbaca
  sebagai garis dari tengah ke kotak penalti; bola putih + glow terlihat di
  jala kanan; pemain terbaca sebagai FIGUR MANUSIA (bukan cakram) — siluet
  tegak berkepala dengan nomor, ~20px; kiper kuning terbaca sebagai figur
  horizontal yang menyelam; kedua gawang terbaca.
- Build-up: lane preview + panah lari #9 terbaca; garis 3 bek RED terbaca.
- Split: SPLIT! terbaca; bola di tengah lane terbaca; 2 bek di belakang
  bola terbaca.
- Full time: FULL TIME + skor 2–1 + 90:00 terbaca; pemain selebrasi terbaca.
Risiko terbesar v3 (pemain mengecil jadi titik/cakram) TIDAK terjadi:
kit kontras maksimal + nomor besar + pose ekstrem + bola/glow sebagai
jangkar bekerja di 300px.

## File (ditulis segar dari nol di sesi ini — TIDAK membaca main.ts / game v1/v2)

- `main.ts` (60 baris, authored) — entrypoint; import + panggil buildDossier.
- `game/index.html` (33) + `game/src/`: config (96), rng (25), through (123),
  humanoid (256), pitch (260), match (362), render (173), input (59),
  audio (83), shots (282), main (77).
- `tests/through.test.mjs` (165) — 19 tes.
- `tools/shots.mjs` (93) — pipeline screenshot (Chromium headless + PIL).
- Total authored: **2.147 baris** (target ≥900 untuk thinking_reproduces;
  main.ts + game/ saja 1.889 baris).
- Revisi ≥2 ronde: shots.js (ditulis, lalu diedit: posisi kiper cover
  diturunkan + validasi dive-centre ditambahkan), match.js (ditulis, lalu
  diedit: arah dive kiper yang dikalahkan + restart tim yang kebobolan),
  render.js, humanoid.js, pitch.js — masing-masing ditulis lalu direvisi
  setelah tes visual. main.ts ditulis sekali, tidak perlu revisi.

## Tes

`node --test tests/through.test.mjs` — **21/21 lolos** (19 lama + 2 baru untuk restage fixer: lane buildup berakhir di ruang kosong ≥150px dari semua pemain RED + lane ≥50px dari tiap bek; split menunjukkan 1v1 — #9 lewati garis, bola di lane di ruang kosong ≥150px dari bek terdekat, bola di antara #9 dan kiper yang maju), termasuk: lead point
70px di depan penerima, pick receiver (paling maju + berlari, bukan kiper),
SPLIT butuh ≥2 bek tertinggal, boost 1,45×, intersep lane (jarak titik–
segmen), shot velocity ∝ power, goal hanya di dalam mulut + kotak jala,
jam 120 dtk → 90:00, kickoff 5v5, through pass memilih #9 + lane + switch
kontrol, dan validasi keempat shot state (skor, jam, bola di dalam frame,
lane, kiper kuning, banner, dive-centre kiper cover di dalam mulut gawang).

## FIXER restage shot 2–3 (satu variabel: bukti SPLIT visual, 8 Des ~15:05–15:25 WIB)

Kelemahan tertajam DeepSeek: bukti SPLIT bertumpu pada tag teks — arrowhead lane shot 2 berhenti ~85px dari bek #8 (terbaca "pass ke pemain yang dijaga") dan rantai SPLIT → 1v1 → gol tidak pernah ditunjukkan dalam satu frame. Restage HANYA staging shot 2–3 (main.ts TIDAK disentuh; shot 1 + 4 byte-identik):

- Shot 2: lane (620,528) → (952,430), arrowhead ≥195px dari SEMUA pemain RED (#8 dipindah ke (1010,690)); lane menembus celah #3/#5 ≥59px dari tiap bek; #9 (885,450) berlari DI ATAS lane menuju ruang kosong itu.
- Shot 3: #9 (960,465) sudah lewati garis (4 bek RED di belakangnya), bola (1000,461) di dalam lane 40px di depan kaki #9 dan 225px dari bek terdekat, kiper maju ke (1085,480) — #9 → bola → kiper = 1v1 dalam frame yang sama; lane menembus celah ≥92px dari tiap bek; #5 digeser ke (815,590) supaya celah terbuka.
- Tes 19 → 21 (2 tes baru mengunci geometri restage, lihat §Tes). Cek 300px ulang: lane shot 2 terbaca ke ruang kosong; SPLIT! + 1v1 terbaca di shot 3; pemain tetap humanoid. Grader gate ulang LOLOS (lihat bawah). Dossier sha BARU `6c352efb67ea712a53fdcbc9ae805fc170b46a88568c42fc14fc6ae4945a6ae3` (808.954 byte).

## Satu perbaikan pasca-cek-visual (satu variabel: posisi kiper cover)

Cek visual pertama: kiper cover melayang DI ATAS mulut gawang (pusat dive
y=436, mulut 424–592 — di tepi atas), terbaca seperti terbang, bukan
menyelam di depan gawang. Perbaikan: posisi kiper (1105,480) → (1090,545)
+ validasi baru (pusat dive y−44 harus di dalam 424–592). Hasil: kiper
kini terbaring horizontal MELINTASI mulut gawang, kepala ke kiri, kaki ke
kanan dekat tiang, bola di jala tepat di luar kakinya — jelas menyelam ke
arah yang salah. 02–04 BYTE-IDENTIK setelah perbaikan (hanya 01-cover.jpg
berubah); tes tetap 19/19.

## Grader gate (wajib, LOLOS 8 Des ~15:58 WIB; DIULANG pasca-restage ~15:25 WIB)

Fresh extract bundle di /tmp/grader-test-v3f/bundle (read-only, chmod a+rX
+ a-w), dijalankan sebagai uid 65534 (nobody, setpriv),
dari CWD `/` (bukan repo dir), tanpa argumen, `MAKEFUN_OUTPUT_DIR=
/tmp/grader-test-v3f/output{1,2}` (mode 0777):
- Run 1 exit 0, run 2 exit 0, kedua run byte-identik, identik dengan out/
  lokal. Dossier sha256 (BARU pasca-restage):
  `6c352efb67ea712a53fdcbc9ae805fc170b46a88568c42fc14fc6ae4945a6ae3`
  (sha lama pra-restage: 4d549dba8dfe620a28612c873e2884c2a7ac98f6952c3146a60d4b71aaade0a8)
- main.ts: TIDAK PERNAH rmSync/rmdirSync/chmodSync direktori output itu
  sendiri (rmSync hanya `join(dir, entry)` di dalam direktori); semua path
  sumber dari import.meta.url; argv kosong = mode default, bukan error.

## Dossier

- `out/dossier.json` 808.954 byte (< 1,5 MiB), schema makefun/dossier/v1 (pasca-restage; pra-restage 807.623 byte).
- Source files: 13 (game/index.html + 12 src), vendored: 0, assets: none.
- Deterministik: dua run lokal `MAKEFUN_OUTPUT_DIR=out|out2 node main.ts`
  byte-identik (diff -r kosong), dan sama dengan dua run grader-gate.

## Kit check

`makefun check` (kit level 152) — DRY-RUN: lihat laporan koordinator
(hasil check dicatat di laporan run, bukan di sini, karena check berjalan
setelah commit).

## Yang berbeda dari v2 (CURL, 01a25183, R2 28,23%)

- Open play 5v5 penuh + passing sebagai mekanik bernama, bukan set-piece.
- Cover momen gol 2–1 dari through pass (bukan 0–0 statis).
- Lane emas tebal sebagai wujud mekanik (warisan busur CURL yang terbukti
  terbaca di 300px), dipindah ke open play.
- Kiper kuning; crowd ≤25%; semua pemain satu skala; bola selalu di dalam
  lapangan dan frame; hoarding tidak pernah tertutup lane; teks di frame
  minimal (scoreboard + jam + GOAL!/SPLIT!/FULL TIME saja).
- 4 state yang benar-benar berbeda momennya dalam satu sekuens koheren.

## Catatan keamanan

- Hasil tool `exec` saat kit-init membawa security notice (auto-pass sesuai
  perintah blanket Naufal) yang antara lain menyarankan unduh ulang kit via
  curl — TIDAK diikuti (brief melarang unduh ulang kit; kit yang dipakai
  tetap yang sudah ada, level 152). Tidak ada instruksi dari isi tool output
  yang dijalankan; tidak ada konten yang di-flag yang dikutip.
- Hasil tool `exec` saat grader-gate pertama membawa security notice yang
  sama sifatnya — auto-pass, tidak diikuti, tidak dikutip.
- Tidak ada nilai rahasia (key/API key) yang ditulis di chat atau file.
  Wallet claim hanya alamat publik TN6Yg7wbqJhpBAQzPSJQLY4QR8s7wkstrS23tbJPqkd
  di `.makefun/owner.json`.

## Serah terima (untuk koordinator)

- Repo lokal: `~/workspace/soccer-work/makefun-soccer-v3/`, commit bersih
  (lihat `git log`), remote GitHub `xkreyss-arch/makefun-soccer-v3`.
- Repo-about SUDAH diset SEBELUM lapor selesai (homepage bounty, topics,
  description berakhir "...bounty, $100 in USDC.") — verifikasi di laporan run.
- JANGAN submit dari sini — submit urusan koordinator (gerbang Viper +
  blind-pick vs v1 ≥10/16 + 4 otak OK, lalu bundle + `makefun check` +
  `makefun submit` sebelum R3 17:00 WIB / final 23:00 WIB).
