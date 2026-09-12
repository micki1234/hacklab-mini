import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { challenges } from '../flags.js';

export const databasePath = fileURLToPath(new URL('./lab.db', import.meta.url));

export function seedDatabase(path = databasePath) {
  const db = new DatabaseSync(path);
  try {
    db.exec(`BEGIN;
      DROP TABLE IF EXISTS orders;
      DROP TABLE IF EXISTS profiles;
      DROP TABLE IF EXISTS products;
      DROP TABLE IF EXISTS secret_notes;
      CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, owner TEXT, item TEXT);
      CREATE TABLE profiles (id INTEGER PRIMARY KEY, name TEXT, email TEXT, private_note TEXT);
      CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price REAL, hidden INTEGER);
      CREATE TABLE secret_notes (id INTEGER PRIMARY KEY, message TEXT);
    `);
    const order = db.prepare('INSERT INTO orders VALUES (?, ?, ?, ?)');
    order.run(1001, 7, 'Alice', 'Mechanical Keyboard');
    order.run(1002, 8, 'Bob', 'Gaming Mouse');
    order.run(1003, 9, 'Sarah', 'USB Microphone');
    const profile = db.prepare('INSERT INTO profiles VALUES (?, ?, ?, ?)');
    for (const [id, name] of [[7, 'Alice'], [8, 'Bob'], [9, 'Sarah']]) {
      profile.run(id, name, `${name.toLowerCase()}@example.local`, 'Training data only');
    }
    const product = db.prepare('INSERT INTO products VALUES (?, ?, ?, ?)');
    for (const row of [[1, 'Mechanical Keyboard', 79, 0], [2, 'Gaming Mouse', 39, 0],
      [3, 'USB Microphone', 59, 0], [4, 'Laptop Stand', 29, 0], [5, 'Internal Test Product', 0, 1]]) {
      product.run(...row);
    }
    db.prepare('INSERT INTO secret_notes VALUES (?, ?)').run(1, challenges['sqli-2'].flag);
    db.exec('COMMIT');
  } finally { db.close(); }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  seedDatabase();
  console.log('Fake shop restored. Browser progress has not changed.');
}
