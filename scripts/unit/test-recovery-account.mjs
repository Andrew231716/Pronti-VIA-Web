import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

test("recovery rotates the code, revokes sessions and keeps the trip list", async () => {
  const dir = mkdtempSync(join(tmpdir(), "pv-recovery-"));
  process.env.PRONTI_KV_DIR = dir;
  try {
    const { default: handler } = await import("../../api/recovery-account.mjs");
    const username = "traveler@via";
    async function call(action, { method = "POST", token, ...body } = {}) {
      let status, data;
      await handler({
        method, url: `/api/recovery-account?action=${action}`,
        headers: { authorization: token ? `Bearer ${token}` : "", origin: "https://andrew231716.github.io" },
        body: { action, username, ...body },
      }, {
        setHeader() {},
        status(value) { status = value; return this; },
        json(value) { data = value; },
      });
      return { status, data };
    }
    const registered = await call("register", { password: "Original123" });
    assert.equal(registered.status, 201);
    const { token, recoveryCode } = registered.data;
    assert.match(recoveryCode, /^[a-f0-9]{40}$/);
    const trips = [{ id: "roma", key: "trip-key", title: "Roma" }];
    assert.equal((await call("save-trips", { method: "PUT", token, trips })).status, 200);
    assert.equal((await call("reset", { password: "Changed123", code: "f".repeat(40) })).status, 401);
    const recovered = await call("reset", { password: "Changed123", code: recoveryCode });
    assert.equal(recovered.status, 200);
    assert.notEqual(recovered.data.recoveryCode, recoveryCode);
    assert.deepEqual(recovered.data.trips, trips);
    assert.equal((await call("me", { method: "GET", token })).status, 401);
    assert.equal((await call("reset", { password: "Changed456", code: recoveryCode })).status, 401);
    assert.equal((await call("login", { password: "Original123" })).status, 401);
    const login = await call("login", { password: "Changed123" });
    assert.equal(login.status, 200);
    assert.deepEqual(login.data.trips, trips);
    assert.equal(login.data.recoveryCode, undefined);
    // Aggiornamento concorrente mentre il login verifica la password
    // (es. sincronizzazione viaggi da un altro dispositivo): il login
    // deve riprovare da solo sull'ultima versione, senza 409 e senza
    // perdere i viaggi arrivati nel frattempo.
    const updatedTrips = [...trips, { id: "ghana", key: "ghana-key", title: "Ghana" }];
    const concurrentLogin = call("login", { password: "Changed123" });
    await new Promise(resolve => setTimeout(resolve, 15));
    assert.equal((await call("save-trips", { method: "PUT", token: login.data.token, trips: updatedTrips })).status, 200);
    const retried = await concurrentLogin;
    assert.equal(retried.status, 200);
    assert.deepEqual(retried.data.trips, updatedTrips);
    assert.equal((await call("me", { method: "GET", token: retried.data.token })).status, 200);
    // Churn intenso: salvataggi viaggi continui (anche identici, come la
    // sync ogni 8 secondi) mentre entrano nuovi login. La sessione e'
    // in un record separato: nessun login deve ricevere 409 e nessun
    // viaggio deve sparire.
    const churnTrips = [...updatedTrips, { id: "extra", key: "extra-key", title: "Extra" }];
    const logins = Array.from({ length: 8 }, () => call("login", { password: "Changed123" }));
    const saves = Array.from({ length: 12 }, (_, i) => call("save-trips", {
      method: "PUT", token: retried.data.token,
      trips: i % 2 ? churnTrips : [...churnTrips].reverse(),
    }));
    const [loginResults, saveResults] = await Promise.all([Promise.all(logins), Promise.all(saves)]);
    assert.ok(loginResults.every(r => r.status === 200), JSON.stringify(loginResults.map(r => r.status)));
    assert.ok(saveResults.every(r => r.status === 200), JSON.stringify(saveResults.map(r => r.status)));
    const afterChurn = await call("me", { method: "GET", token: loginResults[0].data.token });
    assert.equal(afterChurn.status, 200);
    assert.deepEqual(afterChurn.data.trips.map(t => t.id).sort(), ["extra", "ghana", "roma"]);
    // Logout della sessione separata e revoca via reset (authEpoch).
    assert.equal((await call("logout", { token: loginResults[1].data.token })).status, 200);
    assert.equal((await call("me", { method: "GET", token: loginResults[1].data.token })).status, 401);
    const recoveredAgain = await call("reset", { password: "Changed789", code: recovered.data.recoveryCode });
    assert.equal(recoveredAgain.status, 200);
    assert.equal((await call("me", { method: "GET", token: loginResults[0].data.token })).status, 401);
    assert.equal((await call("me", { method: "GET", token: recoveredAgain.data.token })).status, 200);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
