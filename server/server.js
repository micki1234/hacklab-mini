import express from 'express';
import { localCommunity } from './community-local.js';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { timingSafeEqual } from 'node:crypto';
import { databasePath, seedDatabase } from './database/seed.js';
import { challenges } from './flags.js';
import { idorRoutes } from './routes/idor.js';
import { sqliRoutes } from './routes/sqli.js';

export function createApp(path = databasePath) {
  if (!existsSync(path)) seedDatabase(path);
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    // Local host/origin checks also reject DNS rebinding and cross-site requests.
    if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host ?? '')) return res.sendStatus(403);
    const origin = req.headers.origin;
    if ((origin && origin !== `http://${req.headers.host}`) || req.headers['sec-fetch-site'] === 'cross-site') return res.sendStatus(403);
    res.set({
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",
      'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Cache-Control': 'no-store'
    });
    next();
  });
  app.use(express.json({ limit: '2kb' }));
  const community = localCommunity(path + '.community.db');
  app.use('/api/community', async (req,res,next) => {
    try { const response=await community(new Request(`http://${req.headers.host}${req.originalUrl}`,{method:req.method,headers:req.headers,...(req.method==='POST' ? {body:JSON.stringify(req.body)} : {})})); res.status(response.status); response.headers.forEach((v,k)=>res.setHeader(k,v)); res.send(await response.text()); } catch(error){next(error);}
  });
  app.get('/r/:handle', (req,res)=>res.redirect('/community.html?ref='+encodeURIComponent(req.params.handle)));
  app.use('/api', idorRoutes(path), sqliRoutes(path));
  app.post('/api/submit-flag', (req, res) => {
    const { challengeId, flag } = req.body ?? {};
    const challenge = Object.hasOwn(challenges, challengeId ?? '') ? challenges[challengeId] : null;
    if (!challenge || typeof flag !== 'string' || flag.length > 150) return res.status(400).json({ error: 'Choose a challenge and enter a flag.' });
    const input = Buffer.from(flag.trim());
    const expected = Buffer.from(challenge.flag);
    const correct = input.length === expected.length && timingSafeEqual(input, expected);
    res.json(correct ? { correct, xp: challenge.xp } : { correct });
  });
  app.post('/api/reset-lab', (req, res) => {
    if (!req.is('application/json')) return res.sendStatus(415);
    seedDatabase(path);
    res.json({ reset: true });
  });
  const publicPath = fileURLToPath(new URL('../public/', import.meta.url));
  app.get('/profile', (req, res) => res.sendFile(resolve(publicPath, 'lab.html')));
  app.use(express.static(publicPath, { dotfiles: 'deny' }));
  app.use('/api', (req, res) => res.status(404).json({ error: 'That lab request does not exist.' }));
  app.use((req, res) => res.status(404).send('Page not found. Return to http://localhost:3000/challenges.html'));
  app.use((error, req, res, next) => res.status(error.status === 400 ? 400 : 500).json({ error: 'Could not read the request. Check your input and try again.' }));
  return app;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.env.PORT || 3000);
  createApp().listen(port, '127.0.0.1', () => console.log(`HackLab Mini is ready: http://localhost:${port}`));
}
