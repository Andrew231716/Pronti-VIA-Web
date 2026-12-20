// Rotazione chiave vecchi link (2026-12-19), fixture generiche.
import assert from "node:assert/strict";
import { randomBytes, randomUUID } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";

const dir = mkdtempSync(join(tmpdir(), "pronti-rotazione-"));
process.env.PRONTI_KV_DIR = dir;
const { default: trips } = await import("../../netlify/functions/trips.mjs");
after(() => rmSync(dir, { recursive: true, force: true }));
const token = () => randomBytes(32).toString("hex");
const base = "https://pronti-via-k7es.netlify.app";
async function call(path, method, key, body) {
  const response = await trips(new Request(`${base}/api/trips/${path}`, {
    method,
    headers: { Origin: "https://andrew231716.github.io", "Content-Type": "application/json",
      ...(key ? { Authorization: `Bearer ${key}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  }));
  return { status: response.status, data: await response.json() };
}

test("rotazione revoca vecchi link, proprietario e inviti personali restano", async () => {
  const id = `pv-${randomUUID()}`;
  const oldKey = token(); const oldView = token();
  const trip = { title: "Roma", members: [{ id: "o1", name: "Proprietario" }],
    meta: { roles: { o1: "owner" }, polls: [{ id: "p1", title: "Dove?", status: "open",
      options: [{ id: "a", label: "Centro", votes: [] }] }] } };
  await call("publish-offline", "POST", oldKey, { pvPublish: { id, viewToken: oldView }, trip });
  const viewer = await call(`${id}/access`, "POST", oldKey, { name: "Luca", role: "viewer" });
  const editor = await call(`${id}/access`, "POST", oldKey, { name: "Anna", role: "editor" });
  assert.equal(viewer.status, 201); assert.equal(editor.status, 201);

  // Senza conferma esplicita e con sola lettura: nessuna rotazione.
  assert.equal((await call(`${id}/access`, "POST", oldKey, { action: "rotate-keys" })).status, 400);
  assert.equal((await call(`${id}/access`, "POST", oldView, { action: "rotate-keys", confirm: true })).status, 403);
  assert.equal((await call(id, "GET", oldKey)).status, 200);

  const rotated = await call(`${id}/access`, "POST", oldKey, { action: "rotate-keys", confirm: true });
  assert.equal(rotated.status, 200);
  assert.match(rotated.data.key, /^[a-f0-9]{64}$/);
  assert.notEqual(rotated.data.key, oldKey);
  assert.equal(rotated.data.invitesPreserved, 2);

  // Vecchi link morti: totale, sola lettura, ripubblicazione offline.
  const oldRead = await call(id, "GET", oldKey);
  assert.equal(oldRead.status, 401); assert.equal(oldRead.data.code, "LINK_REVOKED");
  assert.equal((await call(id, "GET", oldView)).status, 401);
  assert.equal((await call(id, "PUT", oldKey, { trip, revision: 1 })).status, 401);
  assert.equal((await call("publish-offline", "POST", oldKey,
    { pvPublish: { id, viewToken: oldView }, trip })).status, 403);

  // Proprietario con nuova chiave: legge, modifica, gestisce inviti.
  const mine = await call(id, "GET", rotated.data.key);
  assert.equal(mine.status, 200); assert.equal(mine.data.key, rotated.data.key);
  assert.equal(mine.data.viewToken, rotated.data.viewToken);
  assert.equal(mine.data.trip.title, "Roma");
  const view = await call(id, "GET", rotated.data.viewToken);
  assert.equal(view.status, 200); assert.equal(view.data.canEdit, false);
  assert.equal(view.data.key, undefined);
  const access = await call(`${id}/access`, "GET", rotated.data.key);
  assert.equal(access.data.invites.length, 2);
  assert.equal(access.data.rotation.active, true);

  // Inviti personali intatti: viewer legge/vota, editor modifica.
  assert.equal((await call(id, "GET", viewer.data.token)).status, 200);
  const votedTrip = structuredClone(mine.data.trip);
  votedTrip.meta.polls[0].options[0].votes = ["Luca"];
  const voted = await call(id, "PUT", viewer.data.token, { trip: votedTrip, revision: mine.data.revision });
  assert.equal(voted.status, 200);
  const edited = await call(id, "PUT", editor.data.token,
    { trip: { ...voted.data.trip, title: "Firenze" }, revision: voted.data.revision });
  assert.equal(edited.status, 200); assert.equal(edited.data.trip.title, "Firenze");
  assert.equal(edited.data.key, undefined);

  // Seconda rotazione: anche la chiave precedente muore, inviti restano.
  const again = await call(`${id}/access`, "POST", rotated.data.key, { action: "rotate-keys", confirm: true });
  assert.equal(again.status, 200); assert.equal(again.data.generation, 2);
  assert.equal((await call(id, "GET", rotated.data.key)).status, 401);
  assert.equal((await call(id, "GET", again.data.key)).data.trip.title, "Firenze");
  assert.equal((await call(id, "GET", viewer.data.token)).status, 200);
  assert.equal((await call(id, "GET", editor.data.token)).status, 200);
});

test("UI Gruppo e instradamento dichiarano conseguenze e revoca", () => {
  const suite = readFileSync("nuovo-viaggio.js", "utf8") + readFileSync("lib/nuovo-viaggio.mjs", "utf8");
  const shim = readFileSync("api-shim.js", "utf8");
  assert.match(suite, /Cambia chiave e revoca i vecchi link/);
  assert.match(suite, /Prima di confermare, ecco cosa succede/);
  assert.match(suite, /inviti personali attivi/);
  assert.match(suite, /rotate-cancel/);
  assert.doesNotMatch(suite, /restano tecnicamente validi e non si possono revocare/);
  assert.match(shim, /Ogni singolo viaggio passa dal controllo rotazione/);
  assert.match(shim, /LINK_REVOKED/);
  assert.equal(readFileSync("assets/nuovo-viaggio-20261220d.js", "utf8"), readFileSync("nuovo-viaggio.js", "utf8"));
});
