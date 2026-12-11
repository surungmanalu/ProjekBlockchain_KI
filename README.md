# ChainGrade — Sistem Pencatatan & Verifikasi Nilai Mahasiswa Berbasis Blockchain

Aplikasi web prototipe untuk tugas **Keamanan Informasi** yang mendemonstrasikan bagaimana teknologi **Blockchain** (Custom Hash Chain + SHA-256 + Proof of Work) mengamankan integritas data nilai akademik mahasiswa dari manipulasi ilegal (*tampering*).

## Konsep Keamanan Informasi yang Diterapkan
1. **Cryptographic Hash (SHA-256) & Avalanche Effect:** Setiap data nilai di-hash secara deterministik. Mengubah satu angka saja menyebabkan hash blok berubah total.
2. **Hash Chaining (`previous_hash`):** Setiap blok menyimpan hash dari blok sebelumnya. Manipulasi pada blok lama otomatis memutus validitas blok-blok setelahnya (*cascading invalidation*).
3. **Proof of Work (`nonce`):** Setiap blok baru harus melalui proses *mining* hingga hash diawali `000` (difficulty = 3), sehingga mempersulit upaya pemalsuan rantai blok.
4. **Integrity & Auditability:** Transkrip nilai dapat diverifikasi kapan saja menggunakan NIM atau Hash Blok.

## Cara Menjalankan Aplikasi
```powershell
pip install -r requirements.txt
python app.py
```
Lalu buka browser dan kunjungi: **http://127.0.0.1:5050** (atau lihat alamat port yang ditampilkan di terminal).

## Skenario Demo untuk Presentasi Tugas
1. Buka tab **Input & Daftar Nilai** → tambahkan nilai mahasiswa baru dan perhatikan proses *mining* (`nonce` & waktu komputasi).
2. Buka tab **Verifikasi Transkrip** → masukkan NIM `210101001` atau salin Hash Blok untuk membuktikan nilai terverifikasi asli.
3. Buka tab **Blockchain Explorer** → tunjukkan keterkaitan `Previous Hash` dan `Stored Hash` dari Blok #0 (Genesis) hingga blok terakhir.
4. Buka tab **Simulasi Serangan (Demo)** → pilih salah satu blok nilai, ubah nilainya secara paksa (misal dari 62 menjadi 98), lalu klik **Jalankan Simulasi Manipulasi**.
5. Tunjukkan bahwa banner peringatan langsung muncul, hash tersimpan vs hash hitung ulang berbeda total, dan blok setelahnya ikut menjadi **TIDAK VALID** di Blockchain Explorer.
6. Klik **Pulihkan Data Asli** untuk mengembalikan blockchain ke kondisi valid.
