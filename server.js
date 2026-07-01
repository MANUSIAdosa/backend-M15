// server.js
const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'portal',
  waitForConnections: true,
  connectionLimit: 10,
});

// GET /api/quotes — returns 9 random quotes as JSON
app.get('/api/quotes', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, text, author, created_at FROM quotes ORDER BY RAND() LIMIT 9'
    );
    res.json({ quotes: rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch quotes' });
  }
});

// GET /quotes — displays the quotes webpage
app.get('/quotes', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, text, author, created_at FROM quotes ORDER BY RAND() LIMIT 9'
    );
    const quotes = rows;

    res.send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Daily Inspiration</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=Source+Sans+3:wght@300;400;600&display=swap" rel="stylesheet" />
  <style>
    :root {
      --bg: #0f0f0f;
      --fg: #f0ece2;
      --muted: #7a756d;
      --accent: #e8a838;
      --card: rgba(255,255,255,0.04);
      --border: rgba(255,255,255,0.08);
    }
    * { margin:0; padding:0; box-sizing:border-box; }
    body {
      background: var(--bg);
      color: var(--fg);
      font-family: 'Source Sans 3', sans-serif;
      min-height: 100vh;
      overflow-x: hidden;
    }

    /* ambient background */
    .bg-glow {
      position: fixed; inset: 0; z-index: 0; pointer-events: none;
      background:
        radial-gradient(ellipse 600px 400px at 15% 20%, rgba(232,168,56,0.07), transparent),
        radial-gradient(ellipse 500px 500px at 85% 70%, rgba(232,168,56,0.05), transparent),
        radial-gradient(ellipse 800px 300px at 50% 100%, rgba(232,168,56,0.04), transparent);
    }

    .container {
      position: relative; z-index: 1;
      max-width: 1100px;
      margin: 0 auto;
      padding: 60px 24px 80px;
    }

    header {
      text-align: center;
      margin-bottom: 56px;
    }
    header .label {
      display: inline-block;
      font-size: 11px;
      font-weight: 600;
      letter-spacing: 3px;
      text-transform: uppercase;
      color: var(--accent);
      border: 1px solid var(--accent);
      padding: 6px 18px;
      border-radius: 100px;
      margin-bottom: 20px;
    }
    header h1 {
      font-family: 'Playfair Display', serif;
      font-weight: 900;
      font-size: clamp(2.4rem, 5vw, 3.8rem);
      line-height: 1.15;
      color: var(--fg);
    }
    header p {
      margin-top: 14px;
      color: var(--muted);
      font-size: 1.05rem;
      font-weight: 300;
    }

    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
      gap: 20px;
    }

    .card {
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 32px 28px;
      position: relative;
      overflow: hidden;
      transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
      opacity: 0;
      transform: translateY(24px);
      animation: fadeUp 0.5s ease forwards;
    }
    .card:hover {
      transform: translateY(-4px);
      border-color: rgba(232,168,56,0.25);
      box-shadow: 0 12px 40px rgba(232,168,56,0.08);
    }
    .card::before {
      content: '\\201C';
      position: absolute;
      top: -10px; left: 18px;
      font-family: 'Playfair Display', serif;
      font-size: 100px;
      color: rgba(232,168,56,0.10);
      line-height: 1;
      pointer-events: none;
    }

    @keyframes fadeUp {
      to { opacity:1; transform:translateY(0); }
    }

    .card .text {
      font-family: 'Playfair Display', serif;
      font-size: 1.15rem;
      font-weight: 400;
      line-height: 1.6;
      color: var(--fg);
      margin-bottom: 20px;
      position: relative;
      z-index: 1;
    }
    .card .author {
      font-size: 0.85rem;
      font-weight: 600;
      color: var(--accent);
      letter-spacing: 0.5px;
    }
    .card .date {
      margin-top: 6px;
      font-size: 0.75rem;
      color: var(--muted);
    }

    .refresh-wrap {
      text-align: center;
      margin-top: 48px;
    }
    .refresh-btn {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: transparent;
      border: 1px solid var(--border);
      color: var(--fg);
      font-family: 'Source Sans 3', sans-serif;
      font-size: 0.95rem;
      font-weight: 600;
      padding: 14px 32px;
      border-radius: 100px;
      cursor: pointer;
      transition: all 0.3s ease;
    }
    .refresh-btn:hover {
      border-color: var(--accent);
      color: var(--accent);
      box-shadow: 0 0 20px rgba(232,168,56,0.12);
    }
    .refresh-btn svg {
      width: 16px; height: 16px;
      transition: transform 0.4s ease;
    }
    .refresh-btn:hover svg {
      transform: rotate(180deg);
    }

    /* stagger animation */
    .card:nth-child(1) { animation-delay: 0.05s; }
    .card:nth-child(2) { animation-delay: 0.1s; }
    .card:nth-child(3) { animation-delay: 0.15s; }
    .card:nth-child(4) { animation-delay: 0.2s; }
    .card:nth-child(5) { animation-delay: 0.25s; }
    .card:nth-child(6) { animation-delay: 0.3s; }
    .card:nth-child(7) { animation-delay: 0.35s; }
    .card:nth-child(8) { animation-delay: 0.4s; }
    .card:nth-child(9) { animation-delay: 0.45s; }

    @media (max-width: 700px) {
      .grid { grid-template-columns: 1fr; }
      .container { padding: 40px 16px 60px; }
    }
  </style>
</head>
<body>
  <div class="bg-glow"></div>
  <div class="container">
    <header>
      <span class="label">Daily Inspiration</span>
      <h1>Words That Move You</h1>
      <p>A fresh set of quotes every time you visit.</p>
    </header>
    <div class="grid" id="quotes-grid">
      ${quotes.map(q => `
        <div class="card">
          <div class="text">${escapeHtml(q.text)}</div>
          <div class="author">— ${escapeHtml(q.author)}</div>
          <div class="date">${new Date(q.created_at).toLocaleDateString('en-US', { year:'numeric', month:'long', day:'numeric' })}</div>
        </div>
      `).join('')}
    </div>
    <div class="refresh-wrap">
      <button class="refresh-btn" onclick="location.reload()">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="23 4 23 10 17 10"/><polyline points="1 20 1 14 7 14"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
        Load New Quotes
      </button>
    </div>
  </div>
</body>
</html>`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to load quotes.');
  }
});

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));