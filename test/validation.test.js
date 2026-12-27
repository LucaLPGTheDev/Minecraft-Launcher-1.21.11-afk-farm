const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateServer,
  validateOfflineServer,
  validateOfflineName,
  validateInstanceId
} = require("../src/validation");

test("accepts a DNS server and valid port for normal account mode", () => {
  assert.equal(validateServer("play.example.net:25565"), "play.example.net:25565");
});

test("rejects malformed server addresses and ports", () => {
  assert.throws(() => validateServer("bad host"), /valid server address/);
  assert.throws(() => validateServer("example.net:65536"), /port must be between/);
  assert.throws(() => validateServer("example.net:0"), /port must be between/);
});

test("restricts offline mode to localhost and private LAN addresses", () => {
  assert.equal(validateOfflineServer("localhost:25565"), "localhost:25565");
  assert.equal(validateOfflineServer("127.0.0.1"), "127.0.0.1");
  assert.equal(validateOfflineServer("10.0.0.5:25565"), "10.0.0.5:25565");
  assert.equal(validateOfflineServer("172.16.0.2"), "172.16.0.2");
  assert.equal(validateOfflineServer("192.168.1.20"), "192.168.1.20");
  assert.throws(() => validateOfflineServer("play.example.net"), /restricted to localhost and private-LAN/);
  assert.throws(() => validateOfflineServer("8.8.8.8"), /restricted to localhost and private-LAN/);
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
