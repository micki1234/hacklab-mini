import { parentPort, workerData } from 'node:worker_threads';
import { DatabaseSync, constants } from 'node:sqlite';

const db = new DatabaseSync(workerData.databasePath, { readOnly: true, allowExtension: false });
try {
  // Constrain this teaching flaw to SELECTs over fake lab data. No files,
  // extensions, writes, PRAGMAs, attached databases, or recursive queries.
  db.setAuthorizer((action, table, column, database) => {
    if (action === constants.SQLITE_SELECT) return constants.SQLITE_OK;
    if (action === constants.SQLITE_READ && database === 'main' &&
        ['products', 'secret_notes', 'sqlite_master', 'sqlite_schema'].includes(table)) return constants.SQLITE_OK;
    if (action === constants.SQLITE_FUNCTION &&
        ['like', 'count', 'group_concat', 'length', 'substr', 'lower', 'upper', 'coalesce'].includes(column)) return constants.SQLITE_OK;
    return constants.SQLITE_DENY;
  });
  // INTENTIONALLY VULNERABLE TRAINING CODE
  // DO NOT COPY THIS PATTERN INTO REAL APPLICATIONS
  const sql = `SELECT id, name, price, hidden FROM products WHERE hidden = 0 AND name LIKE '%${workerData.query}%'`;
  const rows = [];
  for (const row of db.prepare(sql).iterate()) {
    rows.push(row);
    if (rows.length >= 30) break;
  }
  parentPort.postMessage({ rows });
} catch {
  parentPort.postMessage({ error: 'The database could not read that search. Check your quotes and try again.' });
} finally { db.close(); }
