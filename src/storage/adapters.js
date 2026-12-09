import { Capacitor } from '@capacitor/core';
import { CapacitorSQLite, SQLiteConnection } from '@capacitor-community/sqlite';

export const DATABASE_NAME = 'vocafold-user-data';

export function createIndexedDBAdapter(factory = window.indexedDB) {
  let database;
  const open = () => database || (database = new Promise((resolve, reject) => {
    if (!factory) { reject(new Error('Local database is unavailable in this browser.')); return; }
    const request = factory.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('documents');
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Close other Vocafold tabs and retry.'));
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => { db.close(); database = null; };
      resolve(db);
    };
  }).catch(error => { database = null; throw error; }));
  async function transact(mode, value, options) {
    const db = await open();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('documents', mode);
      const store = transaction.objectStore('documents');
      const request = mode === 'readonly' || options ? store.get('user-data') : store.put(value, 'user-data');
      let result;
      let conflict;
      request.onsuccess = () => {
        result = request.result;
        if (mode === 'readwrite' && options) {
          if (JSON.stringify(result) !== JSON.stringify(options.expected)) {
            conflict = new Error('Your data changed in another Vocafold window. Please try again.');
            transaction.abort();
          } else store.put(value, 'user-data');
        }
      };
      transaction.oncomplete = () => resolve(result);
      transaction.onabort = () => reject(conflict || transaction.error || new Error('Could not commit local data.'));
      transaction.onerror = () => { /* onabort reports the rolled-back transaction. */ };
    });
  }
  return { kind: 'IndexedDB', read: () => transact('readonly'), write: (value, options) => transact('readwrite', value, options) };
}

export function createSQLiteAdapter(sqlite = new SQLiteConnection(CapacitorSQLite)) {
  let connection;
  const open = () => connection || (connection = (async () => {
    await sqlite.checkConnectionsConsistency();
    const exists = await sqlite.isConnection('vocafold', false);
    const db = exists.result ? await sqlite.retrieveConnection('vocafold', false) :
      await sqlite.createConnection('vocafold', false, 'no-encryption', 1, false);
    await db.open();
    // Schema/data versions are independent of app versions. Never delete or recreate user data on upgrade.
    await db.execute('CREATE TABLE IF NOT EXISTS user_data (id INTEGER PRIMARY KEY CHECK (id = 1), payload TEXT NOT NULL);');
    return db;
  })().catch(error => { connection = null; throw error; }));
  return {
    kind: 'SQLite',
    async read() {
      const db = await open();
      const rows = await db.query('SELECT payload FROM user_data WHERE id = 1;');
      return rows.values?.length ? JSON.parse(rows.values[0].payload) : undefined;
    },
    async write(data, options) {
      const db = await open();
      // One parameterized SQLite transaction commits cards, progress and hidden cards together.
      const payload = JSON.stringify(data);
      const result = options ? (options.expected === undefined ?
        await db.run('INSERT INTO user_data (id, payload) VALUES (1, ?) ON CONFLICT(id) DO NOTHING;', [payload], true) :
        await db.run('UPDATE user_data SET payload = ? WHERE id = 1 AND payload = ?;', [payload, JSON.stringify(options.expected)], true)) :
        await db.run('INSERT INTO user_data (id, payload) VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET payload = excluded.payload;', [payload], true);
      if (result?.changes?.changes !== 1) throw new Error('Could not commit your data. Another Vocafold window may have changed it. Please try again.');
    },
  };
}

export const getDefaultAdapter = () => Capacitor.isNativePlatform() ? createSQLiteAdapter() : createIndexedDBAdapter();
