let currentState = null;

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.classList.add("hidden");
  }, 3600);
}

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function shortHash(hash) {
  if (!hash) return "-";
  return `${hash.slice(0, 12)}...${hash.slice(-8)}`;
}

function previewLetterGrade(val) {
  const n = parseFloat(val);
  if (isNaN(n) || n < 0 || n > 100) return "-";
  if (n >= 85) return "A";
  if (n >= 80) return "AB";
  if (n >= 70) return "B";
  if (n >= 65) return "BC";
  if (n >= 55) return "C";
  if (n >= 40) return "D";
  return "E";
}

async function fetchChain() {
  const res = await fetch("/api/chain");
  const data = await res.json();
  currentState = data;
  renderAll(data);
}

function renderAll(data) {
  const { validation, blocks, grades } = data;

  // Header status pill & KPI
  const pill = document.getElementById("global-status-pill");
  const banner = document.getElementById("tamper-alert-banner");
  const bannerDetail = document.getElementById("tamper-alert-detail");
  const integrityEl = document.getElementById("stat-integrity");
  const integritySub = document.getElementById("stat-integrity-sub");

  document.getElementById("stat-total-blocks").textContent = validation.total_blocks;
  document.getElementById("stat-total-grades").textContent = grades.length;
  document.getElementById("stat-difficulty").textContent = `Proof of Work (Difficulty: ${validation.difficulty})`;

  if (validation.is_valid) {
    pill.textContent = "✅ INTEGRITAS VALID";
    pill.className = "status-pill status-valid";
    banner.classList.add("hidden");
    integrityEl.textContent = "VALID";
    integrityEl.className = "stat-value text-success";
    integritySub.textContent = "Semua hash SHA-256 & rantai blok cocok";
  } else {
    pill.textContent = `⚠️ TAMPERED (${validation.invalid_count} Blok Rusak)`;
    pill.className = "status-pill status-invalid";
    banner.classList.remove("hidden");
    bannerDetail.textContent = `Terdeteksi kerusakan integritas pada Blok #${validation.invalid_indices.join(", #")}. Lihat tab Blockchain Explorer untuk detail perbedaan hash.`;
    integrityEl.textContent = "TIDAK VALID";
    integrityEl.className = "stat-value text-danger";
    integritySub.textContent = `Blok terdampak: #${validation.invalid_indices.join(", #")}`;
  }

  renderGradesTable(grades);
  renderExplorer(blocks);
  renderTamperOptions(grades);
}

function renderGradesTable(grades) {
  const tbody = document.getElementById("grades-tbody");
  if (!grades.length) {
    tbody.innerHTML = `<tr><td colspan="6" class="muted">Belum ada data nilai.</td></tr>`;
    return;
  }

  tbody.innerHTML = grades
    .slice()
    .reverse()
    .map(
      (g) => `
      <tr>
        <td><strong>#${g.block_index}</strong><br><span class="muted" style="font-size:0.75rem">${escapeHtml(g.timestamp)}</span></td>
        <td><strong>${escapeHtml(g.nama_mahasiswa)}</strong><br><span class="muted">${escapeHtml(g.nim)}</span></td>
        <td><strong>${escapeHtml(g.mata_kuliah)}</strong><br><span class="muted">${escapeHtml(g.kode_mk)} • ${g.sks} SKS • ${escapeHtml(g.dosen)}</span></td>
        <td><strong>${g.nilai_angka}</strong> <span class="badge badge-info">${escapeHtml(g.nilai_huruf)}</span></td>
        <td>
          <span class="hash-chip" title="Klik untuk menyalin Hash Blok" onclick="copyHash('${g.hash}')">
            ${shortHash(g.hash)}
          </span>
        </td>
        <td>
          ${
            g.is_valid
              ? `<span class="badge badge-valid">✓ Valid</span>`
              : `<span class="badge badge-invalid">✕ Tampered</span>`
          }
        </td>
      </tr>
    `
    )
    .join("");
}

function renderExplorer(blocks) {
  const container = document.getElementById("chain-container");
  container.innerHTML = blocks
    .map((b, idx) => {
      const isGenesis = b.data.type === "GENESIS";
      const dataHtml = isGenesis
        ? `<div class="muted">${escapeHtml(b.data.message)}</div>`
        : `
          <div class="kv-grid">
            <div><span class="muted">NIM / Nama:</span><br><strong>${escapeHtml(b.data.nim)} — ${escapeHtml(b.data.nama_mahasiswa)}</strong></div>
            <div><span class="muted">Mata Kuliah:</span><br><strong>${escapeHtml(b.data.kode_mk)} ${escapeHtml(b.data.mata_kuliah)} (${b.data.sks} SKS)</strong></div>
            <div><span class="muted">Nilai:</span><br><strong>${b.data.nilai_angka} (${escapeHtml(b.data.nilai_huruf)})</strong></div>
            <div><span class="muted">Dosen / Semester:</span><br><strong>${escapeHtml(b.data.dosen)}</strong> (${escapeHtml(b.data.semester)})</div>
          </div>
        `;

      const mismatchHtml =
        b.hash !== b.computed_hash
          ? `
            <div class="hash-row">
              <span class="hash-label text-danger">Computed Hash (Baru):</span>
              <span class="mono text-danger">${b.computed_hash}</span>
            </div>
          `
          : "";

      const reasonsHtml =
        b.reasons && b.reasons.length
          ? `<ul class="reason-list">${b.reasons.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}</ul>`
          : "";

      const arrow = idx < blocks.length - 1 ? `<div class="chain-arrow">⬇</div>` : "";

      return `
        <div class="block-card ${b.is_valid ? "block-valid" : "block-invalid"}">
          <div class="block-header">
            <div>
              <strong>Blok #${b.index} ${isGenesis ? "(Genesis Block)" : "(Data Nilai)"}</strong>
              <span class="muted"> • ${escapeHtml(b.timestamp)} • Nonce: ${b.nonce}</span>
            </div>
            ${
              b.is_valid
                ? `<span class="badge badge-valid">✓ BLOK VALID</span>`
                : `<span class="badge badge-invalid">⚠️ BLOK TIDAK VALID</span>`
            }
          </div>
          ${dataHtml}
          <div class="block-meta" style="margin-top:12px; padding-top:10px; border-top:1px solid var(--border);">
            <div class="hash-row">
              <span class="hash-label">Previous Hash:</span>
              <span class="mono muted">${b.previous_hash}</span>
            </div>
            <div class="hash-row">
              <span class="hash-label">Stored Hash:</span>
              <span class="mono" style="color:#93c5fd">${b.hash}</span>
            </div>
            ${mismatchHtml}
          </div>
          ${reasonsHtml}
        </div>
        ${arrow}
      `;
    })
    .join("");
}

function renderTamperOptions(grades) {
  const select = document.getElementById("tamper-block-select");
  const prevVal = select.value;
  select.innerHTML = grades
    .map(
      (g) =>
        `<option value="${g.block_index}">Blok #${g.block_index} — ${escapeHtml(g.nama_mahasiswa)} (${escapeHtml(g.nim)}) — ${escapeHtml(g.mata_kuliah)} [Nilai: ${g.nilai_angka} / ${escapeHtml(g.nilai_huruf)}]</option>`
    )
    .join("");
  if (prevVal && grades.some((g) => String(g.block_index) === prevVal)) {
    select.value = prevVal;
  }
}

window.copyHash = async function (hash) {
  try {
    await navigator.clipboard.writeText(hash);
    showToast("Hash blok disalin! Kamu bisa menempelkannya di tab Verifikasi.");
  } catch {
    showToast("Hash: " + hash);
  }
};

async function runVerify(query) {
  const container = document.getElementById("verify-result");
  container.innerHTML = `<p class="muted">Memverifikasi terhadap rantai blockchain...</p>`;
  const res = await fetch(`/api/verify?q=${encodeURIComponent(query)}`);
  const data = await res.json();

  if (!res.ok) {
    container.innerHTML = `<div class="info-box danger">${escapeHtml(data.error)}</div>`;
    return;
  }

  if (!data.found) {
    container.innerHTML = `<div class="info-box danger">❌ Tidak ditemukan data nilai dengan NIM atau Hash "<strong>${escapeHtml(query)}</strong>".</div>`;
    return;
  }

  const headerBanner = data.chain_valid
    ? `<div class="info-box success">✅ <strong>TERVERIFIKASI ASLI:</strong> Ditemukan ${data.records.length} catatan nilai pada rantai blockchain yang utuh dan valid.</div>`
    : `<div class="info-box danger">⚠️ <strong>PERINGATAN:</strong> Data ditemukan, namun rantai blockchain saat ini terdeteksi mengalami manipulasi (Tampered)!</div>`;

  const cards = data.records
    .map(
      (r) => `
      <div class="verify-card ${r.is_valid ? "valid" : "invalid"}">
        <div class="row-between">
          <strong>Blok #${r.block_index} — ${escapeHtml(r.mata_kuliah)} (${escapeHtml(r.kode_mk)})</strong>
          ${
            r.is_valid
              ? `<span class="badge badge-valid">✓ KEASLIAN VALID</span>`
              : `<span class="badge badge-invalid">✕ DATA TIDAK VALID / TERMANIPULASI</span>`
          }
        </div>
        <div class="kv-grid">
          <div><span class="muted">Mahasiswa:</span><br><strong>${escapeHtml(r.nama_mahasiswa)} (${escapeHtml(r.nim)})</strong></div>
          <div><span class="muted">Nilai Akhir:</span><br><strong>${r.nilai_angka} (${escapeHtml(r.nilai_huruf)})</strong></div>
          <div><span class="muted">SKS / Semester:</span><br><strong>${r.sks} SKS • ${escapeHtml(r.semester)}</strong></div>
          <div><span class="muted">Dosen Pengampu:</span><br><strong>${escapeHtml(r.dosen)}</strong></div>
        </div>
        <div style="margin-top:10px; font-size:0.82rem;">
          <div class="muted">Hash Blok (SHA-256):</div>
          <div class="mono" style="color:#93c5fd">${r.hash}</div>
        </div>
        ${
          r.reasons && r.reasons.length
            ? `<ul class="reason-list">${r.reasons.map((rs) => `<li>${escapeHtml(rs)}</li>`).join("")}</ul>`
            : ""
        }
      </div>
    `
    )
    .join("");

  container.innerHTML = headerBanner + cards;
}

async function restoreChain() {
  const res = await fetch("/api/restore", { method: "POST" });
  const data = await res.json();
  if (res.ok) {
    showToast("♻️ " + data.message);
    document.getElementById("tamper-result").classList.add("hidden");
    await fetchChain();
  } else {
    showToast("❌ " + (data.error || "Gagal memulihkan data."));
  }
}

// Event Listeners
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

document.getElementById("nilai_angka").addEventListener("input", (e) => {
  document.getElementById("grade-letter-preview").textContent =
    "Huruf: " + previewLetterGrade(e.target.value);
});

document.getElementById("grade-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const form = e.target;
  const payload = Object.fromEntries(new FormData(form).entries());
  const btn = document.getElementById("btn-submit-grade");
  const resultBox = document.getElementById("mining-result");

  btn.disabled = true;
  btn.textContent = "⛏️ Sedang Mining Blok...";

  try {
    const res = await fetch("/api/grades", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (!res.ok) {
      resultBox.className = "info-box danger";
      resultBox.innerHTML = `❌ ${escapeHtml(data.error)}`;
      resultBox.classList.remove("hidden");
      showToast(data.error);
    } else {
      resultBox.className = "info-box success";
      resultBox.innerHTML = `
        <strong>✅ Blok #${data.block.index} berhasil di-mining!</strong><br>
        Waktu Proof of Work: <strong>${data.mining_ms} ms</strong> • Nonce: <strong>${data.block.nonce}</strong><br>
        Hash: <span class="mono">${data.block.hash}</span>
      `;
      resultBox.classList.remove("hidden");
      form.reset();
      document.getElementById("sks").value = 3;
      document.getElementById("semester").value = "Ganjil 2026/2027";
      document.getElementById("grade-letter-preview").textContent = "Huruf: -";
      showToast(`Blok #${data.block.index} berhasil ditambahkan ke blockchain!`);
      await fetchChain();
    }
  } finally {
    btn.disabled = false;
    btn.textContent = "⛏️ Simpan & Mining Blok";
  }
});

document.getElementById("verify-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const q = document.getElementById("verify-input").value.trim();
  if (q) runVerify(q);
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    const q = chip.dataset.query;
    document.getElementById("verify-input").value = q;
    runVerify(q);
  });
});

document.getElementById("tamper-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const index = document.getElementById("tamper-block-select").value;
  const nilai_angka = document.getElementById("tamper-new-score").value;
  const box = document.getElementById("tamper-result");

  const res = await fetch("/api/tamper", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ index: Number(index), nilai_angka: Number(nilai_angka) }),
  });
  const data = await res.json();

  if (!res.ok) {
    showToast("❌ " + data.error);
    return;
  }

  const info = data.tamper_info;
  box.className = "info-box danger";
  box.innerHTML = `
    <strong>⚠️ Manipulasi Terdeteksi pada Blok #${info.index}!</strong><br>
    Nilai diubah paksa: <strong>${escapeHtml(info.old_nilai)}</strong> ➔ <strong>${escapeHtml(info.new_nilai)}</strong><br>
    <div style="margin-top:6px;">
      <span class="muted">Hash Tersimpan (Asli):</span><br>
      <span class="mono">${info.stored_hash}</span>
    </div>
    <div style="margin-top:4px;">
      <span class="text-danger">Hash Hitung Ulang (Berubah Total / Avalanche Effect):</span><br>
      <span class="mono text-danger">${info.computed_hash}</span>
    </div>
  `;
  box.classList.remove("hidden");
  showToast("⚠️ Integritas rusak! Cek Blockchain Explorer untuk melihat efek berantai.");
  await fetchChain();
});

document.getElementById("btn-restore-banner").addEventListener("click", restoreChain);
document.getElementById("btn-restore-tab").addEventListener("click", restoreChain);

document.getElementById("btn-validate-top").addEventListener("click", async () => {
  await fetchChain();
  if (currentState?.validation?.is_valid) {
    showToast("✅ Hasil Validasi: Seluruh rantai blockchain VALID dan utuh.");
  } else {
    showToast("⚠️ Hasil Validasi: Terdeteksi manipulasi data pada blockchain!");
  }
});

document.getElementById("btn-reset-demo").addEventListener("click", async () => {
  const res = await fetch("/api/reset", { method: "POST" });
  const data = await res.json();
  if (res.ok) {
    showToast("🔄 " + data.message);
    document.getElementById("tamper-result").classList.add("hidden");
    await fetchChain();
  }
});

// Load awal
fetchChain();
