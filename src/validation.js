const crypto = require("node:crypto");

const SERVER_PATTERN = /^[a-zA-Z0-9.-]+(?::\\d{1,5})?$/;
const OFFLINE_NAME_PATTERN = /^[A-Z]{16}$/;
const INSTANCE_ID_PATTERN = /^[A-Za-z0-9._ -]{1,100}$/;

function validateServer(value) {
  const server = String(value || "").trim();
  if (!server) return "";
  if (server.length > 260 || /\\s/.test(server) || !SERVER_PATTERN.test(server)) {
    throw new Error("Enter a valid server address, optionally followed by :port.");
  }
  const portMatch = server.match(/:(\\d+)$/);
  if (portMatch && (Number(portMatch[1]) < 1 || Number(portMatch[1]) > 65535)) {
    throw new Error("Server port must be between 1 and 65535.");
  }
  return server;
}

function validateOfflineServer(value) {
  const server = validateServer(value);
  if (!server) throw new Error("Enter a localhost or private-LAN test server address.");
  const host = server.replace(/:\\d+$/, "").toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return server;
  const octets = host.split(".");
  if (octets.length !== 4 || octets.some(part => !/^\\d{1,3}$/.test(part))) {
    throw new Error("Offline username mode is restricted to localhost and private-LAN test servers.");
  }
  const ip = octets.map(Number);
  if (ip.some(part => part < 0 || part > 255)) throw new Error("Enter a valid private IPv4 address.");
  const [a, b] = ip;
  const isPrivate = a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || a === 127;
  if (!isPrivate) throw new Error("Offline username mode is restricted to localhost and private-LAN test servers.");
  return server;
}

function validateOfflineName(value) {
  const name = String(value || "").trim();
  if (!OFFLINE_NAME_PATTERN.test(name)) {
    throw new Error("Generated offline usernames must be exactly 16 uppercase letters (A–Z).");
  }
  return name;
}

function generateOfflineNames(count = 40) {
  if (!Number.isInteger(count) || count < 1 || count > 40) {
    throw new Error("Generate between 1 and 40 usernames.");
  }
  const names = new Set();
  while (names.size < count) {
    let name = "";
    for (let i = 0; i < 16; i++) name += String.fromCharCode(65 + crypto.randomInt(26));
    names.add(name);
  }
  return [...names];
}

function validateInstanceId(value) {
  const id = String(value || "");
  if (!INSTANCE_ID_PATTERN.test(id) || id === "." || id === ".." || pathSegment(id) !== id) {
    throw new Error("Invalid Prism instance ID.");
  }
  return id;
}
function pathSegment(value) { return value.replace(/[\\\\/]/g, ""); }

module.exports = { validateServer, validateOfflineServer, validateOfflineName, generateOfflineNames, validateInstanceId };
