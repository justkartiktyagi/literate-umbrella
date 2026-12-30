import { MongoClient } from 'mongodb';
import crypto from 'node:crypto';

let client;
export async function users() {
  client ??= new MongoClient(process.env.MONGODB_URI).connect().catch(e => { client = undefined; throw e; });
  return (await client).db('planner').collection('users');
}
const hmac = s => {
  if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET missing');
  return crypto.createHmac('sha256', process.env.JWT_SECRET).update(s).digest('base64url');
};
export function sign(user) {
  const body = Buffer.from(JSON.stringify({ user, exp: Date.now() + 30 * 864e5 })).toString('base64url');
  return body + '.' + hmac(body);
}
export function verify(req) {
  const [body, sig] = (req.headers.authorization || '').replace('Bearer ', '').split('.');
  if (!body || !sig) return null;
  const a = Buffer.from(sig), b = Buffer.from(hmac(body));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  const p = JSON.parse(Buffer.from(body, 'base64url'));
  return p.exp > Date.now() ? p.user : null;
}
