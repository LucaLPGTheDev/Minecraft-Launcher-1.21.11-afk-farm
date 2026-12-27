const test = require("node:test");
const assert = require("node:assert/strict");
const { validateServer, validateOfflineName, validateInstanceId } = require("../src/validation");

test("accepts a DNS server and valid port", () => {
  assert.equal(validateServer("play.example.net:25565"), "play.example.net:25565");
});

test("rejects malformed server addresses and ports", () => {
  assert.throws(() => validateServer("bad host"), /valid server address/);
  assert.throws(() => validateServer("example.net:65536"), /port must be between/);
  assert.throws(() => validateServer("example.net:0"), /port must be between/);
});

test("accepts valid offline usernames", () => {
  assert.equal(validateOfflineName("Player_123"), "Player_123");
});

test("rejects invalid offline usernames", () => {
  assert.throws(() => validateOfflineName("ab"), /3–16 characters/);
  assert.throws(() => validateOfflineName("name with spaces"), /3–16 characters/);
  assert.throws(() => validateOfflineName("name!"), /3–16 characters/);
});

test("rejects unsafe instance IDs", () => {
  assert.equal(validateInstanceId("1.21.1-fabric"), "1.21.1-fabric");
  assert.throws(() => validateInstanceId(".."), /Invalid Prism instance ID/);
  assert.throws(() => validateInstanceId("../outside"), /Invalid Prism instance ID/);
});
