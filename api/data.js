import { users, verify } from './_lib.js';

export default async function handler(req, res) {
  try {
    const id = verify(req);
    if (!id) return res.status(401).json({ error: 'Please log in again.' });
    const col = await users();
    res.setHeader('Cache-Control', 'no-store');
    if (req.method === 'GET') return res.json((await col.findOne({ _id: id }))?.data || {});
    if (req.method === 'PUT' && req.body && typeof req.body === 'object') {
      await col.updateOne({ _id: id }, { $set: { data: req.body } });
      return res.json({ ok: true });
    }
    res.status(405).end();
  } catch (e) { console.error(e); res.status(500).json({ error: 'Server error.' }); }
}
