import assert from "node:assert/strict";
import test from "node:test";
import {
  classifyAuthCallback,
  isResetPath,
  resetUrlPreservingCallback,
  shouldLeaveForReset,
} from "./recovery";

const origin = "https://englishclasseswcami-droid.github.io/planificador-cami";

test("el hash de recovery y el code de PKCE se reconocen en cualquier ruta", () => {
  assert.equal(
    classifyAuthCallback(`${origin}/#access_token=abc&refresh_token=def&type=recovery`),
    "hash",
  );
  assert.equal(classifyAuthCallback(`${origin}/login/?code=the-code`), "code");
  assert.equal(classifyAuthCallback(`${origin}/mes/?type=recovery&token_hash=abc`), "hash");
  assert.equal(classifyAuthCallback(`${origin}/#access_token=abc&type=signup`), null);
  assert.equal(classifyAuthCallback(`${origin}/login/`), null);
});

test("solo se sale hacia /reset/ si el link no llegó ahí", () => {
  const hash = `${origin}/#access_token=abc&type=recovery`;
  assert.equal(shouldLeaveForReset(hash, "/planificador-cami/"), true);
  assert.equal(shouldLeaveForReset(hash, "/planificador-cami/login"), true);
  assert.equal(shouldLeaveForReset(hash, "/planificador-cami/reset/"), false);
  assert.equal(shouldLeaveForReset(`${origin}/login/`, "/planificador-cami/login/"), false);
  assert.equal(isResetPath("/planificador-cami/reset"), true);
});

test("al mover el link se conservan el query y el hash", () => {
  process.env.NEXT_PUBLIC_BASE_PATH = "/planificador-cami";
  assert.equal(
    resetUrlPreservingCallback(`${origin}/login/?code=abc`),
    "/planificador-cami/reset/?code=abc",
  );
  assert.equal(
    resetUrlPreservingCallback(`${origin}/#access_token=abc&type=recovery`),
    "/planificador-cami/reset/#access_token=abc&type=recovery",
  );
});
