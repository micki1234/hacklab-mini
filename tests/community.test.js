import test from 'node:test';
import assert from 'node:assert/strict';
import { communityService } from '../server/community.js';
import { localCommunity } from '../server/community-local.js';
import { challenges } from '../server/flags.js';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createOnlineCommunity } from '../netlify/functions/_shared/community.mjs';

function harness(handler) {
  let cookie='';
  return async(action,body,headers={})=>{
    const response=await handler(new Request('http://localhost/api/community'+(action ? '/'+action : ''),{method:body===undefined?'GET':'POST',headers:{'content-type':'application/json',cookie,...headers},...(body===undefined?{}:{body:JSON.stringify(body)})}));
    if(response.headers.has('set-cookie')) cookie=response.headers.get('set-cookie').split(';')[0];
    return {status:response.status,...await response.json()};
  };
}
function service(){let state={players:{}};return communityService({async read(){return state;},async update(fn){const next=structuredClone(state),result=fn(next);state=next;return result;}});}
async function solve(client,id){await client('start',{challengeId:id});return client('complete',{challengeId:id,flag:challenges[id].flag});}

test('captures require session/start and valid flag, replay retains time and rank',async()=>{
  const c=harness(service());assert.equal((await c('complete',{challengeId:'idor-1',flag:'bad'})).status,400);
  await c('start',{});assert.equal((await c('complete',{challengeId:'idor-1',flag:challenges['idor-1'].flag})).status,400);
  await c('start',{challengeId:'idor-1'});assert.equal((await c('complete',{challengeId:'idor-1',flag:'bad'})).correct,false);
  const first=await solve(c,'idor-1'),again=await solve(c,'idor-1');assert.equal(again.me.completed,1);assert.equal(again.seconds,first.seconds);assert.equal(again.me.rank,1);
});
test('referrals credit only first capture; name uniqueness, private emails and launch gates',async()=>{
  const s=service(),a=harness(s),b=harness(s),d=harness(s),e=harness(s);
  await a('start',{});await a('name',{handle:'mick'});
  assert.equal((await a('social',{social:'javascript:alert(1)'})).status,400);
  assert.equal((await a('social',{social:'https://github.com/mick'})).me.social,'https://github.com/mick');
  await b('start',{referrer:'mick'});assert.equal((await a()).me.invites,0);
  await solve(b,'idor-1');await solve(b,'idor-2');assert.equal((await a()).me.invites,1);
  assert.equal((await b('name',{handle:'mick'})).status,400);
  assert.equal((await a('launch',{email:'mick@example.com',consent:true})).status,400);
  for(const id of Object.keys(challenges))await solve(a,id);
  assert.equal((await a()).me.founding,1);
  await d('start',{referrer:'mick'});await solve(d,'idor-1');assert.equal((await a()).me.earlyAccess,true);
  await e('start',{referrer:'mick'});await solve(e,'idor-1');assert.equal((await a()).me.inviteBadge,true);
  assert.equal((await a('launch',{email:'mick@example.com',consent:false})).status,400);
  assert.equal((await a('launch',{email:'mick@example.com',consent:true})).me.launchJoined,true);
  assert.equal((await a()).leaderboard[0].social,'https://github.com/mick');
  assert.equal((await a('social',{social:''})).me.social,null);
  assert.ok(!JSON.stringify(await a()).includes('mick@example.com'));
  assert.ok(!JSON.stringify(await b()).includes('referrer'));
  assert.equal((await a('start',{}, {origin:'https://evil.example'})).status,403);
});
test('first 100 finishers receive unique permanent founding numbers',async()=>{
  const s=service();let last;
  for(let i=1;i<=101;i++){
    const c=harness(s);for(const id of Object.keys(challenges))last=await solve(c,id);
    assert.equal(last.me.founding,i<=100?i:null);
  }
  assert.equal(last.founders.length,100);assert.equal(new Set(last.founders.map(p=>p.founding)).size,100);
});
test('local records survive service recreation and stay outside public responses',async()=>{
  const folder=mkdtempSync(join(tmpdir(),'hacklab-community-'));
  try{const path=join(folder,'community.db'),a=harness(localCommunity(path));await solve(a,'idor-1');const result=await harness(localCommunity(path))();assert.equal(result.total,1);assert.equal(result.me,null);}finally{rmSync(folder,{recursive:true,force:true});}
});

test('online conditional saves retry a race without losing captures or duplicating badge numbers',async()=>{
  let state=null,revision=0,conflict=false;
  const store={async get(){return structuredClone(state);},async getWithMetadata(){return state ? {data:structuredClone(state),etag:String(revision)} : null;},async setJSON(key,next,condition){
    await new Promise(resolve=>setImmediate(resolve));
    if((condition.onlyIfNew && state) || (condition.onlyIfMatch && condition.onlyIfMatch!==String(revision))){conflict=true;return {modified:false};}
    state=structuredClone(next);return {modified:true,etag:String(++revision)};
  }};
  const service=createOnlineCommunity(()=>store),a=harness(service),b=harness(service);
  for(const id of Object.keys(challenges).slice(0,3)){await solve(a,id);await solve(b,id);}
  await a('start',{challengeId:'sqli-2'});await b('start',{challengeId:'sqli-2'});
  const results=await Promise.all([a('complete',{challengeId:'sqli-2',flag:challenges['sqli-2'].flag}),b('complete',{challengeId:'sqli-2',flag:challenges['sqli-2'].flag})]);
  assert.equal(conflict,true);assert.deepEqual(results.map(r=>r.me.founding).sort(),[1,2]);assert.equal((await a()).founders.length,2);
});
