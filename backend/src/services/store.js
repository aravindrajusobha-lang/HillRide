import { randomBytes, randomUUID, createHash } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const dataDir = path.join(backendDir, 'data');
const dataPath = path.join(dataDir, 'hillride.json');
let state = { bookings: [], payments: [], shares: [] };
let writeChain = Promise.resolve();

export const newSecret = () => randomBytes(32).toString('hex');
export const secretHash = (value) => createHash('sha256').update(value).digest('hex');
export const newId = (prefix) => `${prefix}_${randomUUID()}`;

export async function initializeStore() {
  await mkdir(dataDir, { recursive: true });
  try {
    const stored = JSON.parse(await readFile(dataPath, 'utf8'));
    state = {
      bookings: Array.isArray(stored.bookings) ? stored.bookings : [],
      payments: Array.isArray(stored.payments) ? stored.payments : [],
      shares: Array.isArray(stored.shares) ? stored.shares : [],
    };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await persist();
  }
}

async function persist() {
  const tempPath = `${dataPath}.tmp`;
  const contents = JSON.stringify(state, null, 2);
  writeChain = writeChain.then(async () => {
    await writeFile(tempPath, contents, 'utf8');
    await rename(tempPath, dataPath);
  });
  await writeChain;
}

export const store = {
  read(readFn) {
    return structuredClone(readFn(state));
  },
  async mutate(mutator) {
    const result = mutator(state);
    await persist();
    return structuredClone(result);
  },
};
