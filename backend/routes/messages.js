const express = require('express');
const router = express.Router();
const pool = require('../server');     // DB pool
const auth = require('../middleware/auth');


// POST /api/messages  -> send message (junior ya senior kisi ko bhi)
router.post('/', auth, async (req, res) => {
  const { toUserId, text } = req.body;

  if (!toUserId || !text || !text.trim()) {
    return res.status(400).json({ msg: 'toUserId and text are required' });
  }

  try {
    const cleanText = text.trim();

    const [result] = await pool.query(
      'INSERT INTO messages (from_user_id, to_user_id, text, created_at) VALUES (?, ?, ?, NOW())',
      [req.user.id, toUserId, cleanText]
    );

    res.json({
      id: result.insertId,
      from_user_id: req.user.id,
      to_user_id: toUserId,
      text: cleanText,
      created_at: new Date(),
    });
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).send('Server error');
  }
});


// GET /api/messages/inbox -> messages received by logged-in user (list view)
router.get('/inbox', auth, async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT m.id,
              m.from_user_id,
              u.name AS from_name,
              m.text,
              m.created_at
       FROM messages m
       JOIN users u ON u.id = m.from_user_id
       WHERE m.to_user_id = ?
       ORDER BY m.created_at DESC
       LIMIT 50`,
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    console.error('Inbox error:', err);
    res.status(500).send('Server error');
  }
});


// NEW: GET /api/messages/thread/:otherUserId -> full conversation between 2 users
router.get('/thread/:otherUserId', auth, async (req, res) => {
  const otherId = parseInt(req.params.otherUserId, 10);
  if (!otherId) {
    return res.status(400).json({ msg: 'Invalid user id' });
  }

  try {
    const [rows] = await pool.query(
      `SELECT m.id,
              m.from_user_id,
              m.to_user_id,
              u_from.name AS from_name,
              m.text,
              m.created_at
       FROM messages m
       JOIN users u_from ON u_from.id = m.from_user_id
       WHERE (m.from_user_id = ? AND m.to_user_id = ?)
          OR (m.from_user_id = ? AND m.to_user_id = ?)
       ORDER BY m.created_at ASC`,
      [req.user.id, otherId, otherId, req.user.id]
    );

    res.json(rows);
  } catch (err) {
    console.error('Thread fetch error:', err);
    res.status(500).send('Server error');
  }
});

module.exports = router;
