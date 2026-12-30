import crypto from 'node:crypto';
import { users, sign } from './_lib.js';

const hash = (pw, salt) => crypto.scryptSync(pw, salt, 64).toString('hex');

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();
  try {
    const { mode, username, password, code } = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' || !/^[\w.@+-]{3,50}$/.test(username) || password.length < 8 || password.length > 100)
      return res.status(400).json({ error: 'Username: 3+ letters or numbers. Password: 8+ characters.' });
    const col = await users(), id = username.toLowerCase();
    if (mode === 'register') {
      if (!process.env.SIGNUP_CODE || code !== process.env.SIGNUP_CODE) return res.status(403).json({ error: 'Wrong invite code.' });
      const salt = crypto.randomBytes(16).toString('hex');
      try { await col.insertOne({ _id: id, salt, hash: hash(password, salt), data: {} }); }
      catch (e) { if (e.code === 11000) return res.status(409).json({ error: 'Username is taken.' }); throw e; }
    } else {
      const u = await col.findOne({ _id: id });
      if (!u || u.hash !== hash(password, u.salt)) return res.status(401).json({ error: 'Wrong username or password.' });
    }
    res.json({ token: sign(id) });
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error. Check Vercel logs.' }); }
}
