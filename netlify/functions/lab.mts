import { onlineCommunity } from './_shared/community.mjs';
import type { Config } from '@netlify/functions';
import { timingSafeEqual } from 'node:crypto';
import { challenges } from '../../server/flags.js';

function reply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: {
    'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'",
    'Referrer-Policy': 'no-referrer'
  } });
}

function products() {
  return [
    { id: 1, name: 'Mechanical Keyboard', price: 79, hidden: 0 },
    { id: 2, name: 'Gaming Mouse', price: 39, hidden: 0 },
    { id: 3, name: 'USB Microphone', price: 59, hidden: 0 },
    { id: 4, name: 'Laptop Stand', price: 29, hidden: 0 },
    { id: 5, name: 'Internal Test Product', price: 0, hidden: 1 }
  ];
}

// CONTROLLED EDUCATIONAL SIMULATION, NOT SQL EXECUTION.
// Accept a small documented grammar. Never eval input or send it to a database.
function search(query: string) {
  const items = products();
  const match = query.match(/^([^']*)'\s+OR\s+(\d{1,6})\s*=\s*(\d{1,6})\s*--[^\r\n]*$/i);
  const textMatch = query.match(/^([^']*)'\s+OR\s+'([^'\r\n]{0,50})'\s*=\s*'([^'\r\n]{0,50})'\s*--[^\r\n]*$/i);
  if (match || textMatch) {
    const condition = match ? Number(match[2]) === Number(match[3]) : textMatch![2] === textMatch![3];
    const prefix = (match ?? textMatch)![1].toLowerCase();
    const rows = condition ? items : items.filter(item => !item.hidden && item.name.toLowerCase().includes(prefix));
    return reply({ rows, simulated: true, ...(condition ? { flag: challenges['sqli-1'].flag } : {}) });
  }
  // Four fixed columns; only the fake note table is represented.
  const union = query.match(/^([^']*)'\s+UNION\s+(?:ALL\s+)?SELECT\s+(id|0|1)\s*,\s*message\s*,\s*(0|NULL)\s*,\s*(0|NULL)\s+FROM\s+secret_notes\s*--[^\r\n]*$/i);
  if (union) {
    const rows = items.filter(item => !item.hidden && item.name.toLowerCase().includes(union[1].toLowerCase()));
    rows.push({ id: union[2] === '0' ? 0 : 1, name: challenges['sqli-2'].flag, price: 0, hidden: 0 });
    return reply({ rows, simulated: true });
  }
  if (/[';]|--|\/\*/.test(query)) {
    return reply({ error: 'This simulation supports a quoted search with OR and an equality check, or a four-column UNION SELECT from secret_notes. Open the query guide or reveal the next hint. Other SQL forms are not simulated.', simulated: true }, 400);
  }
  // Literal product search. %, _, or SQL keywords have no special meaning here.
  return reply({ rows: items.filter(item => !item.hidden && item.name.toLowerCase().includes(query.toLowerCase())), simulated: true });
}

async function smallJson(req: Request) {
  if (!req.headers.get('content-type')?.toLowerCase().startsWith('application/json')) throw new Error('Use JSON for this request.');
  const reader = req.body?.getReader();
  if (!reader) throw new Error('The request body is missing.');
  const chunks: Uint8Array[] = [];
  let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > 2048) { await reader.cancel(); throw new Error('Keep the request under 2 KB.'); }
    chunks.push(value);
  }
  const body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new Error('Use a JSON object.');
  return body;
}

export default async function handler(req: Request) {
  const url = new URL(req.url);
  if (req.headers.get('sec-fetch-site') === 'cross-site' ||
      (req.headers.has('origin') && req.headers.get('origin') !== url.origin)) return reply({ error: 'Open this request from the training site.' }, 403);
  const path = url.pathname;
  if(path === '/api/community' || path.startsWith('/api/community/')) {
    try { return await onlineCommunity(req); } catch { return reply({error:'Community storage is unavailable. Please retry shortly.'},503); }
  }
  const order = path.match(/^\/api\/orders\/(\d{1,8})$/);
  if (req.method === 'GET') {
    if (path === '/api/edition') return reply({ simulated: true });
    if (order) {
      const id = Number(order[1]);
      const rows = [
        { id: 1001, user_id: 7, owner: 'Alice', item: 'Mechanical Keyboard' },
        { id: 1002, user_id: 8, owner: 'Bob', item: 'Gaming Mouse' },
        { id: 1003, user_id: 9, owner: 'Sarah', item: 'USB Microphone' }
      ];
      const row = rows.find(item => item.id === id);
      return row ? reply({ ...row, ...(id !== 1001 ? { flag: challenges['idor-1'].flag } : {}) }) : reply({ error: 'Order not found. Try another order number.' }, 404);
    }
    if (path === '/api/profile') {
      const ids = url.searchParams.getAll('user_id');
      if (ids.length !== 1 || !/^\d{1,8}$/.test(ids[0])) return reply({ error: 'Use one valid user number.' }, 400);
      const id = Number(ids[0]);
      const name = ({ 7: 'Alice', 8: 'Bob', 9: 'Sarah' } as Record<number, string>)[id];
      return name ? reply({ id, name, email: `${name.toLowerCase()}@example.local`, private_note: 'Training data only', ...(id !== 7 ? { flag: challenges['idor-2'].flag } : {}) }) : reply({ error: 'Profile not found.' }, 404);
    }
    if (path === '/api/search') {
      if (url.searchParams.getAll('q').length > 1) return reply({ error: 'Use one search value.' }, 400);
      const query = url.searchParams.get('q') ?? '';
      return query.length <= 300 ? search(query) : reply({ error: 'Keep your search under 300 characters.' }, 400);
    }
    return reply({ error: 'That lab request does not exist.' }, 404);
  }
  if (req.method !== 'POST') return reply({ error: 'Use GET or POST for this training request.' }, 405);
  if (!['/api/submit-flag', '/api/reset-lab'].includes(path)) return reply({ error: 'That lab request does not exist.' }, 404);
  try {
    const body = await smallJson(req);
    // No shared mutable data: reset cannot change another visitor's lab.
    if (path === '/api/reset-lab') return reply({ reset: true, simulated: true });
    const { challengeId, flag } = body;
    if (typeof challengeId !== 'string' || !Object.hasOwn(challenges, challengeId) || typeof flag !== 'string' || flag.length > 150) return reply({ error: 'Choose a challenge and enter a flag.' }, 400);
    const challenge = challenges[challengeId as keyof typeof challenges];
    const input = Buffer.from(flag.trim());
    const expected = Buffer.from(challenge.flag);
    const correct = input.length === expected.length && timingSafeEqual(input, expected);
    return reply(correct ? { correct, xp: challenge.xp } : { correct });
  } catch { return reply({ error: 'Use a valid JSON object under 2 KB.' }, 400); }
}

export const config: Config = { path: '/api/*' };
