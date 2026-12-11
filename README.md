<div align="center">

  <img src="docs/assets/chaingrade_logo.svg" alt="ChainGrade Logo" width="96" height="96"/>

  # ChainGrade — Academic Blockchain Ledger

  **Sistem pencatatan, audit, dan verifikasi nilai mahasiswa berbasis *Custom Blockchain* (SHA-256 + Hash Chaining + Proof of Work) dengan antarmuka dashboard modern *React + TypeScript + Tailwind CSS v4* bergaya *Vercel Geist × Linear*, mendukung Light/Dark Mode dan *collapsible 64px mini icon rail*.**

  <p align="center">
    <img src="https://img.shields.io/badge/React-19-09090B?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React 19"/>
    <img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8" alt="Tailwind CSS v4"/>
    <img src="https://img.shields.io/badge/Flask-3.0+-09090B?style=for-the-badge&logo=flask&logoColor=white" alt="Flask"/>
    <img src="https://img.shields.io/badge/Crypto-SHA--256_PoW-047857?style=for-the-badge&logo=letsencrypt&logoColor=white" alt="SHA-256 Proof of Work"/>
    <img src="https://img.shields.io/badge/Icons-Lucide_SVG-18181B?style=for-the-badge&logo=lucide&logoColor=white" alt="Lucide Icons"/>
  </p>

  <br/>

  <img src="docs/screenshots/hero_showcase.png" alt="ChainGrade Hero Showcase Light & Dark Mode" width="100%"/>

</div>

---

## Galeri Tampilan Aplikasi

Seluruh tangkapan layar di bawah ini diambil langsung dari build produksi terbaru **ChainGrade** (`http://127.0.0.1:5050`) dan dibingkai dalam jendela studio desktop untuk menampilkan antarmuka **Light Mode**, **Dark Mode**, **64px Mini Icon Rail**, **Verifikasi Transkrip**, **Blockchain Explorer**, hingga **Simulasi Serangan Tampering**.

### 1. Dashboard Utama — Light Mode & Dark Mode

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/01_overview_light.png" alt="Overview & Nilai Light Mode" width="100%"/><br/>
      <b>Overview &amp; Nilai (Light Mode)</b><br/>
      <sub>Default tema terang <i>Geist Light</i>, form mining blok &amp; ledger nilai</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/02_overview_dark.png" alt="Overview & Nilai Dark Mode" width="100%"/><br/>
      <b>Overview &amp; Nilai (Dark Mode)</b><br/>
      <sub>Tema gelap monokrom dengan toggle instan di topbar</sub>
    </td>
  </tr>
</table>

### 2. Verifikasi Kriptografi & Blockchain Explorer (Mini Icon Rail 64px)

<table>
  <tr>
    <td align="center" width="50%">
      <img src="docs/screenshots/03_verify_transcript.png" alt="Verifikasi Transkrip SHA-256" width="100%"/><br/>
      <b>Verifikasi Transkrip</b><br/>
      <sub>Audit keaslian berdasarkan NIM atau Hash Blok SHA-256</sub>
    </td>
    <td align="center" width="50%">
      <img src="docs/screenshots/04_explorer_minirail.png" alt="Blockchain Explorer & 64px Mini Icon Rail" width="100%"/><br/>
      <b>Blockchain Explorer &amp; Mini Rail 64px</b><br/>
      <sub>Tautan <code>previous_hash</code> antar blok + sidebar ringkas (<code>Ctrl+B</code>)</sub>
    </td>
  </tr>
</table>

### 3. Simulasi Serangan & Deteksi Avalanche Effect

<div align="center">
  <img src="docs/screenshots/05_tamper_simulation.png" alt="Simulasi Serangan Manipulasi Data & Avalanche Effect" width="88%"/><br/>
  <b>Simulasi Serangan Manipulasi (Tampering) &amp; Pemulihan Rantai</b><br/>
  <sub>Perubahan 1 nilai memicu mismatch <b>Stored Hash vs Recomputed SHA-256</b>, <i>cascading invalidation</i>, dan banner peringatan global</sub>
</div>

<details>
<summary><b>Spesifikasi Kriptografi &amp; Sistem Desain (SHA-256 PoW + Geist Light/Dark)</b></summary>
<br/>

| Aspek Teknis | Spesifikasi Implementasi | Lokasi Kode |
| :--- | :--- | :--- |
| **Algoritma Hash** | `SHA-256` deterministik (`json.dumps(..., sort_keys=True)`) | `blockchain.py` (`Block.compute_hash`) |
| **Proof of Work** | Target prefix `'0' * 3` (`difficulty = 3`) dengan pencatatan `nonce` & `mining_ms` | `blockchain.py` (`_mine_block`) |
| **Integritas Berantai** | Validasi `block.hash == computed_hash`, PoW prefix, `previous_hash`, & *cascading invalidation* | `blockchain.py` (`validate_chain`) |
| **Persistensi & Recovery** | Penyimpanan JSON lokal (`data/blockchain.json`) + snapshot backup (`data/blockchain_backup.json`) | `blockchain.py` (`save`, `restore_from_backup`) |
| **Design System** | Achromatic surface ladder (`#fafafa` / `#ffffff` Light, `#09090b` / `#0f0f12` Dark), max font-weight `600` (`Geist` & `Geist Mono`) | `frontend/src/index.css` |
| **Navigasi & Interaksi** | Collapsible sidebar `248px <-> 64px` (`Ctrl+B`), ikon SVG **Lucide** tanpa emoji, toast **Sonner**, kurva `cubic-bezier(0.23, 1, 0.32, 1)` | `frontend/src/components/Sidebar.tsx`, `App.tsx` |

</details>

---

## Fitur Utama

- **Input Nilai & Mining Blok (Proof of Work)**: Setiap catatan nilai mahasiswa (`NIM`, `Nama`, `Kode MK`, `Mata Kuliah`, `SKS`, `Semester`, `Nilai Angka 0–100`, `Dosen`) otomatis dikonversi ke nilai huruf standar akademik (`A`, `AB`, `B`, `BC`, `C`, `D`, `E`), di-hash dengan **SHA-256**, dan ditambang hingga memenuhi target `difficulty = 3` dengan laporan waktu komputasi (`ms`) serta `nonce`.
- **Ledger Nilai & Audit Cepat**: Tabel ledger interaktif lengkap dengan filter pencarian instan (`NIM`, nama, mata kuliah, kode MK, atau hash), tombol salin hash SHA-256 dengan umpan balik ikon, serta pintasan audit langsung ke halaman **Verifikasi Transkrip**.
- **Verifikasi Keaslian Transkrip**: Pencarian keaslian berdasarkan **NIM** atau minimal 8 karakter awal **Hash Blok SHA-256**, menampilkan kartu bukti kriptografi tiap mata kuliah lengkap dengan status rantai global dan detail alasan ketidakvalidan apabila terjadi manipulasi.
- **Blockchain Explorer**: Inspektor visual rantai blok dari **Blok #0 (Genesis Block)** hingga blok terbaru, memperlihatkan keterkaitan `Previous Hash` dan `Stored Hash` 64 karakter secara penuh, metadata `Timestamp` & `Nonce`, serta perbandingan `Computed Hash` saat terjadi mismatch.
- **Simulasi Serangan (Tampering Demo) & Pemulihan**: Mengubah paksa nilai pada blok tertentu langsung di storage tanpa mining ulang untuk mendemonstrasikan **SHA-256 Avalanche Effect** dan **Cascading Invalidation**, lengkap dengan tombol **Pulihkan Data Asli** dari backup valid dan **Reset Data Contoh**.
- **Dashboard Industri Responsif**: Desain bersih tanpa emoji dengan ikon SVG **Lucide**, **Light Mode** default + tombol **Dark Mode** persisten di `localStorage`, serta sidebar yang dapat diperkecil menjadi **mini icon rail `64px`** (`Ctrl+B` / `Cmd+B`).

---

## Arsitektur & Kontrak REST API

Frontend **React 19 + TypeScript** di-build oleh **Vite** ke `frontend/dist/` dan dilayani langsung oleh server **Flask** (`app.py`) di port `5050` (atau dengan *hot-reload proxy* Vite di port `5173` selama pengembangan).

| Method & Endpoint | Fungsi Utama | Status Kode & Ringkasan Respons |
| :--- | :--- | :--- |
| `GET /api/chain` | Mengambil seluruh rantai blok, daftar nilai, dan hasil validasi integritas global | `200 OK` — `{ validation, blocks, grades }` |
| `POST /api/grades` | Validasi input, cegah penulisan jika rantai rusak, jalankan *Proof of Work*, dan simpan blok baru | `201 Created` (`400` input invalid, `409` rantai rusak) — `{ message, block, mining_ms }` |
| `GET /api/verify?q=<query>` | Verifikasi catatan nilai berdasarkan NIM atau prefix/full Hash Blok SHA-256 | `200 OK` (`400` query kosong) — `{ query, chain_valid, found, records }` |
| `POST /api/tamper` | Simulasi serangan mengubah `nilai_angka` pada blok target tanpa mining ulang | `200 OK` (`400` indeks/nilai invalid) — `{ message, tamper_info, validation }` |
| `POST /api/restore` | Memulihkan rantai blockchain dari berkas snapshot backup valid terakhir | `200 OK` (`404` backup tidak ada) — `{ message, validation }` |
| `POST /api/reset` | Mereset seluruh rantai kembali ke Genesis Block + 3 data contoh awal | `200 OK` — `{ message, validation }` |

---

## Struktur Direktori

```text
ProjekBlockchain_KI/
├── app.py                                  # Server Flask (REST API + serving bundle React frontend/dist)
├── blockchain.py                           # Core engine: Block, GradeBlockchain, SHA-256, PoW & tamper/restore
├── requirements.txt                        # Dependensi Python (Flask >= 3.0.0)
├── docs/
│   ├── assets/
│   │   └── chaingrade_logo.svg             # Logo vektor resmi ChainGrade
│   └── screenshots/
│       ├── hero_showcase.png               # Banner utama Light & Dark Mode
│       ├── 01_overview_light.png           # Dashboard Overview & Nilai (Light Mode)
│       ├── 02_overview_dark.png            # Dashboard Overview & Nilai (Dark Mode)
│       ├── 03_verify_transcript.png        # Verifikasi Transkrip (SHA-256 Proof Cards)
│       ├── 04_explorer_minirail.png        # Blockchain Explorer + Mini Icon Rail 64px
│       └── 05_tamper_simulation.png        # Simulasi Serangan & Deteksi Avalanche Effect
├── frontend/
│   ├── index.html                          # Entrypoint HTML + Google Fonts (Geist & Geist Mono)
│   ├── package.json                        # React 19, Lucide React, Sonner, Tailwind CSS v4, TypeScript, Vite 8
│   ├── tsconfig.json                       # Konfigurasi TypeScript strict
│   ├── vite.config.ts                      # Plugin React + Tailwind v4 + proxy /api -> 127.0.0.1:5050
│   └── src/
│       ├── main.tsx                        # React 19 root mount
│       ├── index.css                       # Token tema Light/Dark, utilitas permukaan & animasi Emil Kowalski
│       ├── App.tsx                         # Shell dashboard, state rantai, Toaster, shortcut Ctrl+B
│       ├── types/
│       │   └── blockchain.ts               # Definisi tipe TypeScript 1:1 dengan kontrak API Flask
│       ├── lib/
│       │   ├── api.ts                      # Typed fetch client untuk seluruh endpoint /api/*
│       │   └── utils.ts                    # Helper pure function (shortHash, konversi huruf, timestamp)
│       └── components/
│           ├── Sidebar.tsx                 # Sidebar adaptif 248px <-> 64px mini icon rail + mobile drawer
│           ├── Topbar.tsx                  # Header sticky, breadcrumb, status pill, validasi & theme toggle
│           ├── KpiStrip.tsx                # 4 kartu ringkasan KPI (Total Blok, Nilai, SHA-256 PoW, Integritas)
│           ├── OverviewGradesTab.tsx       # Form mining blok baru & tabel ledger nilai mahasiswa
│           ├── VerifyTranscriptTab.tsx     # Konsol verifikasi NIM/Hash & kartu bukti kriptografi
│           ├── BlockExplorerTab.tsx        # Inspektor rantai blok berurutan & perbandingan hash
│           └── AttackSimulationTab.tsx     # Simulator manipulasi data, hash diff & 4 lapisan keamanan
├── static/                                 # Fallback aset statis legacy Flask
└── templates/                              # Fallback template Jinja2 jika frontend/dist belum di-build
```

---

## Quick Start & Menjalankan Aplikasi

### Mode Produksi (Single Server Flask di Port `5050`)

```powershell
# 1. Kloning repositori
git clone https://github.com/iqsanazhr/ProjekBlockchain_KI.git
cd ProjekBlockchain_KI

# 2. Pasang dependensi backend Python
pip install -r requirements.txt

# 3. Pasang dependensi & build frontend React + TypeScript
cd frontend
npm install
npm run build
cd ..

# 4. Jalankan server Flask (otomatis menyajikan bundle React di http://127.0.0.1:5050)
python app.py
```

### Mode Development (Hot-Reload Vite + Backend Flask)

```powershell
# Terminal 1 — Backend API Flask (port 5050)
python app.py

# Terminal 2 — Frontend Vite Dev Server (port 5173, otomatis proxy /api -> 5050)
cd frontend
npm run dev
```

---

## Skenario Demo Presentasi

1. **Overview & Nilai** — Tambahkan satu nilai mahasiswa baru melalui form *Input Nilai & Mining Blok*, lalu tunjukkan durasi *Proof of Work* (`ms`), `nonce`, dan hash SHA-256 yang diawali `000`.
2. **Verifikasi Transkrip** — Klik tombol uji cepat NIM `210101001` (atau klik ikon panah audit di tabel ledger) untuk memperlihatkan bukti kriptografi bahwa nilai terverifikasi asli.
3. **Blockchain Explorer** — Buka menu *Blockchain Explorer* (dan coba perkecil sidebar dengan `Ctrl+B` ke mode mini rail `64px`) untuk memperlihatkan keterkaitan `Previous Hash` dan `Stored Hash` dari Blok `#0` hingga blok terakhir.
4. **Simulasi Serangan (Tampering)** — Pilih **Blok #1**, ubah nilainya secara paksa (misalnya dari `88` menjadi `100`), lalu klik **Jalankan Simulasi Manipulasi**.
5. **Analisis Kerusakan Integritas** — Tunjukkan banner peringatan global, status KPI berubah menjadi `RUSAK`, perbedaan total antara **Stored Hash** vs **Recomputed SHA-256** (*Avalanche Effect*), serta efek berantai (*Cascading Invalidation*) di *Blockchain Explorer*.
6. **Pemulihan Data** — Klik **Pulihkan Data Asli** untuk mengembalikan rantai blockchain ke status `Integritas Valid`.
