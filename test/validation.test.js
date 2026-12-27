const test = require("node:test");
const assert = require("node:assert/strict");
const {
  validateServer, validateOfflineServer, validateOfflineName, generateOfflineNames, validateInstanceId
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
test("accepts only exactly 16 uppercase A-Z offline names", () => {
  assert.equal(validateOfflineName("ABCDEFGHIJKLMNOP"), "ABCDEFGHIJKLMNOP");
  assert.throws(() => validateOfflineName("Player_123"), /exactly 16 uppercase letters/);
  assert.throws(() => validateOfflineName("abcdefghijklmnop"), /exactly 16 uppercase letters/);
  assert.throws(() => validateOfflineName("ABCDEFGHIJKLMNOPQ"), /exactly 16 uppercase letters/);
});
test("generates 40 unique randomized 16-character uppercase usernames", () => {
  const names = generateOfflineNames(40);
  assert.equal(names.length, 40);
  assert.equal(new Set(names).size, 40);
  for (const name of names) assert.match(name, /^[A-Z]{16}$/);
});
test("rejects invalid batch sizes", () => {
  assert.throws(() => generateOfflineNames(0), /between 1 and 40/);
  assert.throws(() => generateOfflineNames(41), /between 1 and 40/);
});
test("rejects unsafe instance IDs", () => {
  assert.equal(validateInstanceId("1.21.1-fabric"), "1.21.1-fabric");
  assert.throws(() => validateInstanceId(".."), /Invalid Prism instance ID/);
  assert.throws(() => validateInstanceId("../outside"), /Invalid Prism instance ID/);
});
