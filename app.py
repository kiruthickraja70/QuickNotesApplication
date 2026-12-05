from contextlib import closing
import os
import sqlite3

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATABASE = os.environ.get("DATABASE_PATH", os.path.join(BASE_DIR, "notes.db"))


def get_db():
    """Open a SQLite database connection with Row factory enabled."""
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def initialize_database():
    """Create the notes table if it does not already exist."""
    with closing(get_db()) as conn:
        with conn:
            conn.execute("""
                CREATE TABLE IF NOT EXISTS notes (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    content TEXT NOT NULL
                )
            """)


initialize_database()


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/add_note", methods=["POST"])
def add_note():
    data = request.get_json(silent=True) or {}
    content = data.get("content", "")
    if not isinstance(content, str):
        return jsonify({"error": "Note content must be text"}), 400

    content = content.strip()
    if not content:
        return jsonify({"error": "Note cannot be empty"}), 400

    with closing(get_db()) as conn:
        with conn:
            cursor = conn.execute("INSERT INTO notes (content) VALUES (?)", (content,))
            note_id = cursor.lastrowid

    return jsonify({"id": note_id, "message": "Note saved successfully!"}), 201


@app.route("/get_notes", methods=["GET"])
def get_notes():
    with closing(get_db()) as conn:
        notes = conn.execute(
            "SELECT id, content FROM notes ORDER BY id DESC"
        ).fetchall()

    return jsonify([dict(note) for note in notes])


@app.route("/delete_note/<int:note_id>", methods=["DELETE"])
def delete_note(note_id):
    with closing(get_db()) as conn:
        with conn:
            cursor = conn.execute("DELETE FROM notes WHERE id = ?", (note_id,))

    if cursor.rowcount == 0:
        return jsonify({"error": "Note not found"}), 404

    return jsonify({"message": "Note deleted successfully!"})


if __name__ == "__main__":
    debug_mode = os.environ.get("FLASK_DEBUG", "true").lower() == "true"
    host = os.environ.get("FLASK_HOST", "127.0.0.1")
    port = int(os.environ.get("FLASK_PORT", "5000"))
    app.run(host=host, port=port, debug=debug_mode)
