import os
import sqlite3
from flask import Flask, render_template, request, session, jsonify

app = Flask(__name__)
app.secret_key = os.environ.get('FLASK_SECRET_KEY', 'dev-secret-key')

DATABASE = 'highscores.db'

def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    conn.execute('''
        CREATE TABLE IF NOT EXISTS highscores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            initials TEXT NOT NULL,
            score INTEGER NOT NULL,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    ''')
    conn.commit()
    conn.close()

init_db()

@app.route('/')
def index():
    return render_template('index.html')

@app.route('/api/leaderboard', methods=['GET'])
def leaderboard():
    conn = get_db()
    rows = conn.execute('SELECT initials, score FROM highscores ORDER BY score DESC LIMIT 10').fetchall()
    conn.close()
    return jsonify([dict(r) for r in rows])

@app.route('/api/score', methods=['POST'])
def submit_score():
    data = request.get_json()
    initials = data.get('initials', '').strip().upper()[:3]
    score = data.get('score', 0)
    if not initials or not isinstance(score, int) or score < 0:
        return jsonify({'error': 'Invalid data'}), 400
    conn = get_db()
    conn.execute('INSERT INTO highscores (initials, score) VALUES (?, ?)', (initials, score))
    conn.commit()
    conn.close()
    return jsonify({'status': 'ok'})

if __name__ == '__main__':
    app.run(debug=True)
# adjust
# recheck this
