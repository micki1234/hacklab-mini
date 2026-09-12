import { Router } from 'express';
import { DatabaseSync } from 'node:sqlite';
import { challenges } from '../flags.js';

export function idorRoutes(databasePath) {
  const router = Router();
  function read(sql, id) {
    const db = new DatabaseSync(databasePath, { readOnly: true });
    try { return db.prepare(sql).get(id); } finally { db.close(); }
  }
  router.get('/orders/:id', (req, res) => {
    if (!/^\d{1,8}$/.test(req.params.id)) return res.status(400).json({ error: 'Use a valid order number.' });
    // INTENTIONALLY VULNERABLE TRAINING CODE
    // DO NOT COPY THIS PATTERN INTO REAL APPLICATIONS
    // Alice (7) is assumed logged in, but ownership is never checked.
    const order = read('SELECT * FROM orders WHERE id = ?', Number(req.params.id));
    if (!order) return res.status(404).json({ error: 'Order not found. Try another order number.' });
    if (order.user_id !== 7) order.flag = challenges['idor-1'].flag;
    res.json(order);
  });
  router.get('/profile', (req, res) => {
    const id = req.query.user_id;
    if (typeof id !== 'string' || !/^\d{1,8}$/.test(id)) return res.status(400).json({ error: 'Use a valid user number.' });
    // INTENTIONALLY VULNERABLE TRAINING CODE
    // DO NOT COPY THIS PATTERN INTO REAL APPLICATIONS
    const profile = read('SELECT * FROM profiles WHERE id = ?', Number(id));
    if (!profile) return res.status(404).json({ error: 'Profile not found.' });
    if (profile.id !== 7) profile.flag = challenges['idor-2'].flag;
    res.json(profile);
  });
  return router;
}
