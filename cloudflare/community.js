import { communityService } from '../server/community.js';

// Keep the small MVP's state format portable. Every write is conditional on the
// revision read, so racing captures retry rather than lose progress or badge IDs.
// D1 contains only community records; teaching SQL never reaches this database.
export function d1Community(db) {
  const read = () => db.prepare('SELECT revision, data FROM community_state WHERE id = 1').first();
  return communityService({
    async read() {
      const row = await read();
      if (!row) throw new Error('Community setup is incomplete.');
      return JSON.parse(row.data);
    },
    async update(change) {
      for (let attempt = 0; attempt < 8; attempt++) {
        const row = await read();
        if (!row) throw new Error('Community setup is incomplete.');
        const state = JSON.parse(row.data);
        const result = change(state);
        const data = JSON.stringify(state);
        if (data === row.data) return result;
        if (new TextEncoder().encode(data).length > 1500000) {
          throw new Error('Community storage is full. You can still practice the labs.');
        }
        const saved = await db.prepare('UPDATE community_state SET data = ?1, revision = revision + 1 WHERE id = 1 AND revision = ?2')
          .bind(data, row.revision).run();
        if (saved.meta.changes === 1) return result;
      }
      throw new Error('Several hackers are saving at once. Please retry.');
    }
  });
}
