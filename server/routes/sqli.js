import { Router } from 'express';
import { Worker } from 'node:worker_threads';
import { challenges } from '../flags.js';

export function sqliRoutes(databasePath) {
  const router = Router();
  let active = 0;
  router.get('/search', (req, res) => {
    const query = req.query.q ?? '';
    if (typeof query !== 'string' || query.length > 300) return res.status(400).json({ error: 'Keep your search under 300 characters.' });
    if (active >= 4) return res.status(429).json({ error: 'The lab is busy. Try again in a moment.' });
    active++;
    const worker = new Worker(new URL('./search-worker.js', import.meta.url), {
      workerData: { databasePath, query }, resourceLimits: { maxOldGenerationSizeMb: 32 }
    });
    let finished = false;
    const finish = (status, data) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      active--;
      worker.terminate();
      res.status(status).json(data);
    };
    const timer = setTimeout(() => finish(400, { error: 'That search took too long. Try a simpler search.' }), 1500);
    worker.on('message', data => {
      if (data.error) return finish(400, data);
      if (data.rows.some(row => row.id === 5 && row.hidden === 1 && row.name === 'Internal Test Product')) {
        data.flag = challenges['sqli-1'].flag;
      }
      finish(200, data);
    });
    worker.on('error', () => finish(500, { error: 'The search stopped. Reset the lab and try again.' }));
    worker.on('exit', () => { if (!finished) finish(500, { error: 'The search stopped. Try again.' }); });
  });
  return router;
}
