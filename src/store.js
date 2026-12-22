// Decision storage on top of Forge's entity store.
// Layout: decision:<id> = record; index = { ids: [...] } capped at 500 newest.

import { kvs as storage } from "@forge/kvs";
import crypto from "crypto";

const INDEX_KEY = "precedent-index-v3";
const MAX_INDEX = 500;

async function readIndex() {
  const idx = await storage.get(INDEX_KEY);
  return (idx && idx.ids) || [];
}

async function writeIndex(ids) {
  await storage.set(INDEX_KEY, { ids: ids.slice(-MAX_INDEX) });
}

async function saveDecision(decision) {
  const id = decision.id || crypto.randomUUID();
  const record = { ...decision, id, createdAt: decision.createdAt || new Date().toISOString() };
  await storage.set(`decision:${id}`, record);
  const ids = await readIndex();
  if (!ids.includes(id)) {
    ids.push(id);
    await writeIndex(ids);
  }
  return record;
}

async function allDecisions() {
  const ids = await readIndex();
  const out = [];
  for (const id of ids) {
    const r = await storage.get(`decision:${id}`);
    if (r) out.push(r);
  }
  return out.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
}

async function deleteDecision(id) {
  await storage.delete(`decision:${id}`);
  const ids = await readIndex();
  await writeIndex(ids.filter((x) => x !== id));
}

export { saveDecision, allDecisions, deleteDecision };
