import os
from flask import Flask, jsonify, render_template, request, send_from_directory
from blockchain import GradeBlockchain

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
FRONTEND_DIST = os.path.join(BASE_DIR, "frontend", "dist")

app = Flask(__name__)
bc = GradeBlockchain(difficulty=3)


@app.route("/")
def index():
    if os.path.exists(os.path.join(FRONTEND_DIST, "index.html")):
        return send_from_directory(FRONTEND_DIST, "index.html")
    return render_template("index.html")


@app.route("/assets/<path:filename>")
def frontend_assets(filename):
    return send_from_directory(os.path.join(FRONTEND_DIST, "assets"), filename)


@app.route("/favicon.svg")
def frontend_favicon():
    if os.path.exists(os.path.join(FRONTEND_DIST, "favicon.svg")):
        return send_from_directory(FRONTEND_DIST, "favicon.svg")
    return ("", 204)


@app.route("/api/chain", methods=["GET"])
def get_chain():
    validation = bc.validate_chain()
    status_map = {b["index"]: b for b in validation["blocks"]}
    blocks = []
    for block in bc.chain:
        b_dict = block.to_dict()
        st = status_map[block.index]
        b_dict["is_valid"] = st["is_valid"]
        b_dict["computed_hash"] = st["computed_hash"]
        b_dict["reasons"] = st["reasons"]
        blocks.append(b_dict)

    return jsonify(
        {
            "validation": validation,
            "blocks": blocks,
            "grades": bc.get_grades(),
        }
    )


@app.route("/api/grades", methods=["POST"])
def add_grade():
    payload = request.get_json(silent=True) or {}
    required = ["nim", "nama_mahasiswa", "mata_kuliah", "nilai_angka", "dosen"]
    missing = [field for field in required if not str(payload.get(field, "")).strip()]
    if missing:
        return jsonify({"error": f"Field wajib diisi: {', '.join(missing)}"}), 400

    # Cegah penambahan blok baru jika rantai sedang rusak
    if not bc.validate_chain()["is_valid"]:
        return (
            jsonify(
                {
                    "error": "Rantai blockchain sedang tidak valid (terdeteksi manipulasi)! Pulihkan data terlebih dahulu sebelum menambahkan nilai baru."
                }
            ),
            409,
        )

    try:
        result = bc.add_grade(payload)
        return jsonify({"message": "Nilai berhasil dicatat & di-mining ke dalam blockchain!", **result}), 201
    except (ValueError, TypeError) as exc:
        return jsonify({"error": str(exc)}), 400


@app.route("/api/verify", methods=["GET"])
def verify_grade():
    query = request.args.get("q", "").strip()
    if not query:
        return jsonify({"error": "Masukkan NIM atau Hash Blok untuk verifikasi."}), 400
    return jsonify(bc.verify(query))


@app.route("/api/tamper", methods=["POST"])
def tamper_block():
    payload = request.get_json(silent=True) or {}
    try:
        index = int(payload.get("index", -1))
        new_nilai = float(payload.get("nilai_angka"))
        result = bc.tamper_block(index, new_nilai)
        validation = bc.validate_chain()
        return jsonify(
            {
                "message": f"Simulasi manipulasi berhasil dilakukan pada Blok #{index}. Sistem mendeteksi kerusakan integritas!",
                "tamper_info": result,
                "validation": validation,
            }
        )
    except (ValueError, TypeError) as exc:
        return jsonify({"error": str(exc)}), 400


@app.route("/api/restore", methods=["POST"])
def restore_chain():
    ok = bc.restore_from_backup()
    if not ok:
        return jsonify({"error": "File backup tidak ditemukan."}), 404
    return jsonify(
        {
            "message": "Data blockchain berhasil dipulihkan ke kondisi asli yang valid.",
            "validation": bc.validate_chain(),
        }
    )


@app.route("/api/reset", methods=["POST"])
def reset_demo():
    bc.reset_demo()
    return jsonify(
        {
            "message": "Blockchain di-reset ke data contoh awal.",
            "validation": bc.validate_chain(),
        }
    )


def find_available_port(preferred_ports=(5050, 5500, 8000, 8888, 3000)) -> int:
    import socket

    for port in preferred_ports:
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
            try:
                s.bind(("127.0.0.1", port))
                return port
            except OSError:
                continue
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


if __name__ == "__main__":
    import os

    env_port = os.environ.get("PORT")
    port = int(env_port) if env_port else find_available_port()
    print(f"\n>>> Buka aplikasi di browser: http://127.0.0.1:{port}\n")
    app.run(debug=True, use_reloader=False, host="127.0.0.1", port=port)
