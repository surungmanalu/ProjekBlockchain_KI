import hashlib
import json
import os
import time
from datetime import datetime


def konversi_nilai_huruf(nilai_angka: float) -> str:
    """Konversi nilai angka (0-100) ke nilai huruf standar akademik."""
    if nilai_angka >= 85:
        return "A"
    elif nilai_angka >= 80:
        return "AB"
    elif nilai_angka >= 70:
        return "B"
    elif nilai_angka >= 65:
        return "BC"
    elif nilai_angka >= 55:
        return "C"
    elif nilai_angka >= 40:
        return "D"
    return "E"


class Block:
    def __init__(
        self,
        index: int,
        timestamp: str,
        data: dict,
        previous_hash: str,
        nonce: int = 0,
        block_hash: str | None = None,
    ):
        self.index = index
        self.timestamp = timestamp
        self.data = data
        self.previous_hash = previous_hash
        self.nonce = nonce
        self.hash = block_hash if block_hash is not None else self.compute_hash()

    def compute_hash(self) -> str:
        """Menghitung hash SHA-256 deterministik dari seluruh isi blok."""
        payload = {
            "index": self.index,
            "timestamp": self.timestamp,
            "data": self.data,
            "previous_hash": self.previous_hash,
            "nonce": self.nonce,
        }
        encoded = json.dumps(payload, sort_keys=True, ensure_ascii=False).encode("utf-8")
        return hashlib.sha256(encoded).hexdigest()

    def to_dict(self) -> dict:
        return {
            "index": self.index,
            "timestamp": self.timestamp,
            "data": self.data,
            "previous_hash": self.previous_hash,
            "nonce": self.nonce,
            "hash": self.hash,
        }

    @classmethod
    def from_dict(cls, raw: dict) -> "Block":
        return cls(
            index=raw["index"],
            timestamp=raw["timestamp"],
            data=raw["data"],
            previous_hash=raw["previous_hash"],
            nonce=raw["nonce"],
            block_hash=raw["hash"],
        )


class GradeBlockchain:
    def __init__(
        self,
        difficulty: int = 3,
        storage_path: str = "data/blockchain.json",
        backup_path: str = "data/blockchain_backup.json",
    ):
        self.difficulty = difficulty
        self.storage_path = storage_path
        self.backup_path = backup_path
        self.chain: list[Block] = []
        os.makedirs(os.path.dirname(self.storage_path), exist_ok=True)
        self.load_or_initialize()

    def _mine_block(self, block: Block) -> float:
        """Menjalankan Proof of Work sederhana hingga hash diawali angka 0 sesuai difficulty."""
        target = "0" * self.difficulty
        start = time.perf_counter()
        block.hash = block.compute_hash()
        while not block.hash.startswith(target):
            block.nonce += 1
            block.hash = block.compute_hash()
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        return elapsed_ms

    def _create_genesis_block(self) -> Block:
        genesis = Block(
            index=0,
            timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            data={
                "type": "GENESIS",
                "message": "Genesis Block — Sistem Pencatatan & Verifikasi Nilai Mahasiswa Berbasis Blockchain",
            },
            previous_hash="0" * 64,
        )
        self._mine_block(genesis)
        return genesis

    def _seed_sample_data(self):
        """Membuat Genesis Block + 3 data nilai contoh agar aplikasi langsung siap didemokan."""
        self.chain = [self._create_genesis_block()]
        samples = [
            {
                "nim": "210101001",
                "nama_mahasiswa": "Andi Pratama",
                "kode_mk": "IF401",
                "mata_kuliah": "Keamanan Informasi",
                "sks": 3,
                "semester": "Ganjil 2026/2027",
                "nilai_angka": 88,
                "dosen": "Dr. Budi Santoso, M.Kom",
            },
            {
                "nim": "210101002",
                "nama_mahasiswa": "Siti Rahmawati",
                "kode_mk": "IF401",
                "mata_kuliah": "Keamanan Informasi",
                "sks": 3,
                "semester": "Ganjil 2026/2027",
                "nilai_angka": 76,
                "dosen": "Dr. Budi Santoso, M.Kom",
            },
            {
                "nim": "210101001",
                "nama_mahasiswa": "Andi Pratama",
                "kode_mk": "IF402",
                "mata_kuliah": "Kriptografi Terapan",
                "sks": 3,
                "semester": "Ganjil 2026/2027",
                "nilai_angka": 62,
                "dosen": "Ir. Rina Wijaya, M.T",
            },
        ]
        for s in samples:
            self.add_grade(s, save=False)
        self.save(update_backup=True)

    def load_or_initialize(self):
        if os.path.exists(self.storage_path):
            with open(self.storage_path, "r", encoding="utf-8") as f:
                raw_chain = json.load(f)
            self.chain = [Block.from_dict(item) for item in raw_chain]
            if not os.path.exists(self.backup_path):
                self.save(update_backup=True)
        else:
            self._seed_sample_data()

    def save(self, update_backup: bool = False):
        serialized = [b.to_dict() for b in self.chain]
        with open(self.storage_path, "w", encoding="utf-8") as f:
            json.dump(serialized, f, indent=2, ensure_ascii=False)
        if update_backup:
            with open(self.backup_path, "w", encoding="utf-8") as f:
                json.dump(serialized, f, indent=2, ensure_ascii=False)

    def add_grade(self, grade_input: dict, save: bool = True) -> dict:
        nilai_angka = float(grade_input["nilai_angka"])
        if nilai_angka < 0 or nilai_angka > 100:
            raise ValueError("Nilai angka harus di antara 0 sampai 100.")

        data = {
            "type": "GRADE",
            "nim": str(grade_input["nim"]).strip(),
            "nama_mahasiswa": str(grade_input["nama_mahasiswa"]).strip(),
            "kode_mk": str(grade_input.get("kode_mk", "")).strip().upper(),
            "mata_kuliah": str(grade_input["mata_kuliah"]).strip(),
            "sks": int(grade_input.get("sks", 3)),
            "semester": str(grade_input.get("semester", "Ganjil 2026/2027")).strip(),
            "nilai_angka": round(nilai_angka, 2) if nilai_angka % 1 != 0 else int(nilai_angka),
            "nilai_huruf": konversi_nilai_huruf(nilai_angka),
            "dosen": str(grade_input["dosen"]).strip(),
        }

        prev_block = self.chain[-1]
        new_block = Block(
            index=prev_block.index + 1,
            timestamp=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            data=data,
            previous_hash=prev_block.hash,
        )
        mining_ms = self._mine_block(new_block)
        self.chain.append(new_block)

        if save:
            # Hanya update backup jika rantai saat ini valid
            validation = self.validate_chain()
            self.save(update_backup=validation["is_valid"])

        return {
            "block": new_block.to_dict(),
            "mining_ms": mining_ms,
        }

    def validate_chain(self) -> dict:
        """Memvalidasi integritas seluruh blok dalam rantai blockchain."""
        target = "0" * self.difficulty
        block_statuses = []
        invalid_indices = []
        chain_broken_before = False

        for i, block in enumerate(self.chain):
            computed_hash = block.compute_hash()
            reasons = []

            if block.hash != computed_hash:
                reasons.append(
                    "Data blok telah dimodifikasi! Hash tersimpan tidak cocok dengan hash hasil perhitungan ulang SHA-256."
                )

            if not computed_hash.startswith(target):
                reasons.append(
                    f"Proof of Work tidak valid (hash tidak diawali '{target}')."
                )

            if i == 0:
                if block.previous_hash != "0" * 64:
                    reasons.append("Previous hash pada Genesis Block tidak valid.")
            else:
                prev_block = self.chain[i - 1]
                prev_computed = prev_block.compute_hash()
                if block.previous_hash != prev_block.hash:
                    reasons.append(
                        f"Previous hash tidak cocok dengan hash Blok #{prev_block.index}."
                    )
                elif block.previous_hash != prev_computed:
                    reasons.append(
                        f"Rantai terputus akibat manipulasi pada Blok #{prev_block.index} (efek berantai / cascading invalidation)."
                    )
                elif chain_broken_before:
                    reasons.append(
                        "Terdampak kerusakan integritas dari blok sebelumnya dalam rantai."
                    )

            is_block_valid = len(reasons) == 0
            if not is_block_valid:
                invalid_indices.append(block.index)
                chain_broken_before = True

            block_statuses.append(
                {
                    "index": block.index,
                    "is_valid": is_block_valid,
                    "stored_hash": block.hash,
                    "computed_hash": computed_hash,
                    "reasons": reasons,
                }
            )

        return {
            "is_valid": len(invalid_indices) == 0,
            "difficulty": self.difficulty,
            "total_blocks": len(self.chain),
            "invalid_count": len(invalid_indices),
            "invalid_indices": invalid_indices,
            "blocks": block_statuses,
        }

    def tamper_block(self, index: int, new_nilai_angka: float) -> dict:
        """
        Simulasi serangan: mengubah nilai mahasiswa langsung di dalam blok
        TANPA mining ulang, untuk membuktikan deteksi manipulasi blockchain.
        """
        if index <= 0 or index >= len(self.chain):
            raise ValueError("Pilih blok nilai yang valid (Blok #1 atau seterusnya).")

        block = self.chain[index]
        if block.data.get("type") != "GRADE":
            raise ValueError("Blok yang dipilih bukan blok nilai mahasiswa.")

        if new_nilai_angka < 0 or new_nilai_angka > 100:
            raise ValueError("Nilai angka harus antara 0 sampai 100.")

        old_nilai = block.data["nilai_angka"]
        old_huruf = block.data["nilai_huruf"]

        block.data["nilai_angka"] = (
            round(new_nilai_angka, 2) if new_nilai_angka % 1 != 0 else int(new_nilai_angka)
        )
        block.data["nilai_huruf"] = konversi_nilai_huruf(new_nilai_angka)

        # Sengaja simpan ke storage utama saja (BUKAN backup), tanpa mengubah block.hash
        self.save(update_backup=False)

        return {
            "index": index,
            "old_nilai": f"{old_nilai} ({old_huruf})",
            "new_nilai": f"{block.data['nilai_angka']} ({block.data['nilai_huruf']})",
            "stored_hash": block.hash,
            "computed_hash": block.compute_hash(),
        }

    def restore_from_backup(self) -> bool:
        """Mengembalikan rantai blockchain ke kondisi asli terakhir yang valid."""
        if not os.path.exists(self.backup_path):
            return False
        with open(self.backup_path, "r", encoding="utf-8") as f:
            raw_chain = json.load(f)
        self.chain = [Block.from_dict(item) for item in raw_chain]
        self.save(update_backup=False)
        return True

    def reset_demo(self):
        """Reset seluruh data kembali ke data contoh awal."""
        self._seed_sample_data()

    def get_grades(self) -> list[dict]:
        """Mengambil daftar nilai mahasiswa beserta status validasi tiap bloknya."""
        validation = self.validate_chain()
        status_map = {b["index"]: b for b in validation["blocks"]}
        results = []
        for block in self.chain:
            if block.data.get("type") == "GRADE":
                st = status_map[block.index]
                results.append(
                    {
                        "block_index": block.index,
                        "timestamp": block.timestamp,
                        "hash": block.hash,
                        "computed_hash": st["computed_hash"],
                        "nonce": block.nonce,
                        "is_valid": st["is_valid"],
                        "reasons": st["reasons"],
                        **block.data,
                    }
                )
        return results

    def verify(self, query: str) -> dict:
        """Verifikasi keaslian nilai berdasarkan NIM atau Hash Blok."""
        q = query.strip().lower()
        validation = self.validate_chain()
        status_map = {b["index"]: b for b in validation["blocks"]}
        matched = []

        for block in self.chain:
            if block.data.get("type") != "GRADE":
                continue
            nim_match = block.data.get("nim", "").lower() == q
            hash_match = block.hash.lower() == q or block.hash.lower().startswith(q)
            if nim_match or (len(q) >= 8 and hash_match):
                st = status_map[block.index]
                matched.append(
                    {
                        "block_index": block.index,
                        "timestamp": block.timestamp,
                        "hash": block.hash,
                        "computed_hash": st["computed_hash"],
                        "previous_hash": block.previous_hash,
                        "nonce": block.nonce,
                        "is_valid": st["is_valid"],
                        "reasons": st["reasons"],
                        **block.data,
                    }
                )

        return {
            "query": query,
            "chain_valid": validation["is_valid"],
            "found": len(matched) > 0,
            "records": matched,
        }
