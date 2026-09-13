import { randomBytes, createHash, timingSafeEqual } from 'node:crypto';
import { challenges } from './flags.js';

const hash = value => createHash('sha256').update(value).digest('hex');
const ids = Object.keys(challenges);
const count = p => Object.keys(p.completed).length;
const publicPlayer = p => ({ handle: p.handle, social: p.social || null, completed: count(p), founding: p.founding, finishedAt: Math.max(0, ...Object.values(p.completed).map(c => c.at)) });
const cleanSocial = value => {
  if (typeof value !== 'string' || value.length > 200) throw new Error('Enter one HTTPS social profile link up to 200 characters.');
  const input=value.trim();
  if (!input) return null;
  let url;
  try { url=new URL(input); } catch { throw new Error('Enter a complete social link beginning with https://.'); }
  if (url.protocol!=='https:' || url.username || url.password || !url.hostname || url.toString().length>200) throw new Error('Enter a complete HTTPS social profile link up to 200 characters.');
  return url.toString();
};
export function snapshot(state, player) {
  const players = Object.values(state.players);
  const ranked = players.filter(count).sort((a,b) => count(b)-count(a) || publicPlayer(a).finishedAt-publicPlayer(b).finishedAt || a.handle.localeCompare(b.handle));
  const invites = player ? players.filter(p => p.referrer === player.handle && count(p) > 0).length : 0;
  return { leaderboard: ranked.slice(0,100).map(publicPlayer), firstSolvers: ids.map(id => ({ id, solver: players.filter(p => p.completed[id]).sort((a,b) => a.completed[id].at-b.completed[id].at || a.handle.localeCompare(b.handle)).map(publicPlayer)[0] ?? null })), founders: players.filter(p=>p.founding).sort((a,b)=>a.founding-b.founding).map(publicPlayer), total: ranked.length,
    me: player ? { ...publicPlayer(player), captures: player.completed, rank: count(player) ? ranked.indexOf(player)+1 : null, invites, inviteBadge: invites>=3, launchJoined: !!player.email, earlyAccess: count(player)===4 && (invites>=2 || !!player.email) } : null };
}

// The adapter serializes local transactions or retries conditional online writes.
export function communityService(adapter) {
  return async function handle(req) {
    const url = new URL(req.url);
    const action = url.pathname.split('/').pop();
    const respond = (data,status=200,cookie) => Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer',...(cookie ? {'Set-Cookie':cookie} : {})}});
    if (req.headers.get('sec-fetch-site')==='cross-site' || (req.headers.has('origin') && req.headers.get('origin')!==url.origin)) return respond({error:'Open this request from HackLab Mini.'},403);
    const token = req.headers.get('cookie')?.match(/(?:^|;\s*)hacklab-player=([a-f0-9]{48})(?:;|$)/)?.[1];
    if (req.method==='GET' && action==='community') { const state = await adapter.read(); return respond(snapshot(state, token ? state.players[hash(token)] : null)); }
    if (req.method!=='POST') return respond({error:'Method not allowed.'},405);
    if (!['start','complete','name','social','launch'].includes(action)) return respond({error:'Unknown community request.'},404);
    let body;
    try {
      if (!req.headers.get('content-type')?.startsWith('application/json')) throw Error();
      const reader=req.body?.getReader(); if(!reader) throw Error(); let size=0; const chunks=[];
      while(true) { const {done,value}=await reader.read(); if(done) break; size+=value.length; if(size>2048){await reader.cancel();throw Error();} chunks.push(value); }
      body=JSON.parse(Buffer.concat(chunks).toString()); if(!body || typeof body!=='object' || Array.isArray(body)) throw Error();
    } catch { return respond({error:'Use a JSON object under 2 KB.'},400); }
    const newToken=token || randomBytes(24).toString('hex');
    try {
      const result=await adapter.update(state=>{
        let player=state.players[hash(newToken)];
        const now=Date.now();
        if(!player && action!=='start') throw new Error('Open a challenge first to start your hacker profile.');
        if(!player) {
          if(Object.keys(state.players).length>=5000) throw new Error('Registration is full for now. You can still practice the labs.');
          const handle='hacker-'+randomBytes(5).toString('hex');
          player={handle,completed:{},starts:{},founding:null,referrer:Object.values(state.players).some(p=>p.handle===body.referrer) ? body.referrer : null,createdAt:now};
          state.players[hash(newToken)]=player;
        }
        if(action==='start' && ids.includes(body.challengeId)) player.starts[body.challengeId] ??= now;
        if(action==='name') {
          if(!/^[a-z][a-z0-9-]{2,23}$/.test(body.handle ?? '')) throw new Error('Use 3–24 lowercase letters, numbers or hyphens; start with a letter.');
          if(Object.values(state.players).some(p=>p!==player && p.handle===body.handle)) throw new Error('That handle is taken. Try another.');
          // Existing referral links remain stable once a custom handle is chosen.
          if(player.named && body.handle!==player.handle) throw new Error('Your chosen handle is permanent so invite links keep working.');
          for(const p of Object.values(state.players)) if(p.referrer===player.handle) p.referrer=body.handle;
          player.handle=body.handle; player.named=true;
        }
        if(action==='social') player.social=cleanSocial(body.social);
        if(action==='launch') {
          if(count(player)!==4) throw new Error('Complete both tracks before joining early access.');
          if(body.consent!==true || typeof body.email!=='string' || body.email.length>254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) throw new Error('Enter your email and agree to the Mission #03 launch notification.');
          player.email=body.email.trim().toLowerCase(); player.consentAt=now;
        }
        let capture;
        if(action==='complete') {
          const challenge=Object.hasOwn(challenges,body.challengeId ?? '') ? challenges[body.challengeId] : null;
          if(!challenge || typeof body.flag!=='string' || body.flag.length>150) throw new Error('Choose a challenge and enter a flag.');
          const actual=Buffer.from(body.flag.trim()), expected=Buffer.from(challenge.flag);
          if(actual.length!==expected.length || !timingSafeEqual(actual,expected)) return {correct:false};
          if(!player.starts[body.challengeId]) throw new Error('Reload this challenge before submitting the flag.');
          player.completed[body.challengeId] ??= {at:now,seconds:Math.max(0,Math.floor((now-player.starts[body.challengeId])/1000))};
          if(count(player)===4 && !player.founding) {
            const assigned=Object.values(state.players).filter(p=>p.founding).length;
            if(assigned<100) player.founding=assigned+1;
          }
          capture={correct:true,xp:challenge.xp,seconds:player.completed[body.challengeId].seconds};
        }
        return {...snapshot(state,player),...capture};
      });
      return respond(result,200,action==='start' ? `hacklab-player=${newToken}; HttpOnly; SameSite=Lax; Path=/; Max-Age=31536000${url.protocol==='https:' ? '; Secure' : ''}` : undefined);
    } catch(error) { return respond({error:error.message},400); }
  };
}
