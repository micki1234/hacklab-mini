import { api } from './app.js';
const $=id=>document.getElementById(id);
const ref=new URLSearchParams(location.search).get('ref') || (location.pathname.startsWith('/r/') ? location.pathname.split('/')[2] : null);
let referral=ref;
try { if(ref && /^[a-z][a-z0-9-]{2,23}$/.test(ref)) localStorage.setItem('hacklab-referrer',ref); referral=localStorage.getItem('hacklab-referrer'); } catch {}
let data,view='leaderboard';
const trackCount=me=>Number(['idor-1','idor-2'].every(id=>me.captures[id]))+Number(['sqli-1','sqli-2'].every(id=>me.captures[id]));
function socialAnchor(player){
  if(!player?.social)return null;
  try{const url=new URL(player.social);if(url.protocol!=='https:')return null;}catch{return null;}
  const link=document.createElement('a');link.className='social-link';link.href=player.social;link.target='_blank';link.rel='noopener noreferrer nofollow';link.textContent=`${player.handle} ↗`;link.setAttribute('aria-label',`${player.handle} social profile (opens in a new tab)`);return link;
}
function render(){
  const me=data.me;
  $('profile-handle').textContent=me.handle;
  $('handle').value=me.handle;
  $('social-link').value=me.social || '';
  $('profile-completed').textContent=`${me.completed} / 4 completed`;
  $('profile-rank').textContent=me.rank ? `Rank #${me.rank} / ${data.total}` : 'Capture a flag to join the board';
  $('invite-count').textContent=me.invites;
  $('invite-link').value=`${location.origin}/r/${me.handle}`;
  $('invite-badge').textContent=me.inviteBadge ? '⚑ Trail Guide — earned' : `${Math.max(0,3-me.invites)} more credited invites to Trail Guide`;
  $('badge-number').textContent=me.founding ? `#${String(me.founding).padStart(3,'0')}` : '#—';
  $('badge-handle').textContent=me.handle;
  $('badge-description').textContent=me.founding ? 'Both tracks solved. A member of the founding class.' : data.founders.length>=100 ? 'The founding class is full. Your challenges and rank still count.' : `${100-data.founders.length} founding places remain. Complete both tracks to claim yours.`;
  $('badge-tracks').replaceChildren(...['idor','sqli'].map(track=>{const el=document.createElement('div');el.textContent=`${track.toUpperCase()} — ${[1,2].every(n=>me.captures[`${track}-${n}`]) ? 'SOLVED' : 'IN PROGRESS'}`;return el;}));
  $('download-badge').hidden=!me.founding;
  $('track-progress').textContent=`${trackCount(me)}/2 TRACKS CAPTURED · ${me.completed}/4 FLAGS`;
  $('finish-tracks').hidden=me.completed===4;
  $('launch-form').hidden=me.completed!==4 || me.launchJoined;
  $('unlock-heading').textContent=me.earlyAccess ? 'Your early access is reserved.' : 'Unlock early access.';
  $('unlock-status').textContent=me.earlyAccess ? (me.launchJoined ? 'Mission #03 is still being built. Your place is saved, and you are on the launch list.' : 'Mission #03 is still being built. Your place is saved. Join the launch list if you want an email when it is ready.') : `Invite ${Math.max(0,2-me.invites)} more hackers who capture a flag, or join the launch list after completing both tracks.`;
  if(me.launchJoined) $('launch-feedback').textContent='You’re on the launch list. Your email is private.';
  renderBoard();
}
function renderBoard(){
  $('ranking-body').replaceChildren();
  $('rank-heading').textContent=view==='firstSolvers' ? 'Challenge' : view==='founders' ? 'Badge' : 'Rank';
  $('score-heading').textContent='Flags';
  $('ranking-caption').textContent=view==='leaderboard' ? `${data.total} hacker${data.total===1 ? '' : 's'} with a capture · showing the first 100` : view==='firstSolvers' ? 'The first recorded capture in each challenge' : `${data.founders.length} / 100 founding hackers`;
  const rows=data[view];
  rows.forEach((row,i)=>{
    const p=view==='firstSolvers' ? row.solver : row;
    const tr=document.createElement('tr'); if(p?.handle===data.me.handle)tr.className='is-me';
    const rank=document.createElement('td');rank.textContent=view==='firstSolvers' ? row.id.toUpperCase() : view==='founders' ? `#${String(p.founding).padStart(3,'0')}` : `#${i+1}`;
    const hacker=document.createElement('td'),link=socialAnchor(p);if(link)hacker.append(link);else hacker.textContent=p?.handle || 'Be the first to solve it';
    const score=document.createElement('td');score.textContent=p ? `${p.completed}/4` : '—';tr.append(rank,hacker,score);$('ranking-body').append(tr);
  });
  if(!rows.length){const tr=document.createElement('tr'),td=document.createElement('td');td.colSpan=3;td.textContent=view==='founders' ? 'No founding badges claimed yet. Finish both tracks to begin the class.' : 'No captures yet. Your first flag could start the board.';tr.append(td);$('ranking-body').append(tr);}
}
async function action(form,status,path,body){const button=form.querySelector('button');button.disabled=true;$(status).textContent='Saving…';try{data=await api(path,body);render();$(status).textContent='Saved.';}catch(e){$(status).textContent=e.message;}finally{button.disabled=false;}}
$('name-form').addEventListener('submit',e=>{e.preventDefault();action(e.currentTarget,'profile-status','/api/community/name',{handle:$('handle').value.trim()});});
$('social-form').addEventListener('submit',e=>{e.preventDefault();action(e.currentTarget,'social-status','/api/community/social',{social:$('social-link').value.trim()});});
$('launch-form').addEventListener('submit',e=>{e.preventDefault();action(e.currentTarget,'launch-feedback','/api/community/launch',{email:$('launch-email').value,consent:$('launch-consent').checked});});
document.querySelectorAll('[data-view]').forEach(button=>button.addEventListener('click',()=>{view=button.dataset.view;document.querySelectorAll('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));renderBoard();}));
$('copy-invite').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('invite-link').value);$('invite-status').textContent='Invite link copied.';}catch{$('invite-link').select();$('invite-status').textContent='Select and copy the invite link above.';}});
$('download-badge').addEventListener('click',()=>{
  if(!data?.me.founding)return;
  const canvas=document.createElement('canvas');canvas.width=1200;canvas.height=800;const c=canvas.getContext('2d');
  c.fillStyle='#242a2b';c.fillRect(0,0,1200,800);c.fillStyle='#eef3f1';c.fillRect(60,60,1080,680);c.fillStyle='#f0cc57';c.fillRect(60,716,1080,24);c.fillStyle='#193e42';
  c.font='24px Consolas, monospace';c.fillText('HACKLAB MINI / FOUNDING CLASS',110,130);c.font='bold 48px Bahnschrift, sans-serif';c.fillText('FOUNDING HACKER',110,235);c.font='bold 160px Bahnschrift, sans-serif';c.fillText(`#${String(data.me.founding).padStart(3,'0')}`,100,405);c.font='32px Consolas, monospace';c.fillText(data.me.handle,110,470);c.fillRect(110,518,980,2);c.font='26px Consolas, monospace';c.fillText('IDOR  / SOLVED',110,575);c.fillText('SQLi  / SOLVED',650,575);c.font='20px Consolas, monospace';c.fillText('Four challenges. Two tracks. One curious hacker.',110,670);
  canvas.toBlob(blob=>{if(!blob){$('download-status').textContent='Could not create the image. Try again.';return;}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=`hacklab-founding-${data.me.founding}.png`;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);$('download-status').textContent='Share image downloaded.';},'image/png');
});
try{data=await api('/api/community/start',{referrer:referral});render();$('community-status').textContent='';}catch(e){$('community-status').textContent=e.message+' Reload to retry.';document.querySelectorAll('main button').forEach(b=>b.disabled=true);}
