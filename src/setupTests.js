import { IDBFactory } from 'fake-indexeddb';

// jsdom does not expose structuredClone. Test documents contain JSON values only.
if (!global.structuredClone) global.structuredClone = value => value === undefined ? undefined : JSON.parse(JSON.stringify(value));
beforeEach(() => { global.indexedDB = new IDBFactory(); });
