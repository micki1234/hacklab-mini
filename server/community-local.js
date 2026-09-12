import { DatabaseSync } from 'node:sqlite';
import { communityService } from './community.js';

export function localCommunity(path) {
  // Separate from the vulnerable fake-shop database and its reset lifecycle.
  const read = db => JSON.parse(db.prepare('SELECT data FROM community WHERE id=1').get()?.data || '{"players":{}}');
  const open = () => { const db=new DatabaseSync(path); db.exec('PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS community(id INTEGER PRIMARY KEY, data TEXT NOT NULL)'); return db; };
  return communityService({
    async read(){const db=open();try{return read(db);}finally{db.close();}},
    async update(change){const db=open();try{db.exec('BEGIN IMMEDIATE');const state=read(db);const result=change(state);db.prepare('INSERT OR REPLACE INTO community VALUES(1,?)').run(JSON.stringify(state));db.exec('COMMIT');return result;}catch(e){db.exec('ROLLBACK');throw e;}finally{db.close();}}
  });
}
