const SERVER_PATTERN = /^[a-zA-Z0-9.-]+(?::\d{1,5})?$/;
const OFFLINE_NAME_PATTERN = /^[A-Za-z0-9_]{3,16}$/;
const INSTANCE_ID_PATTERN = /^[A-Za-z0-9._ -]{1,100}$/;

function validateServer(value) {
  const server = String(value || "").trim();
  if (!server) return "";
  if (server.length > 260 || /\s/.test(server) || !SERVER_PATTERN.test(server)) {
    throw new Error("Enter a valid server address, optionally followed by :port.");
  }
  const portMatch = server.match(/:(\d+)$/);
  if (portMatch && (Number(portMatch[1]) < 1 || Number(portMatch[1]) > 65535)) {
    throw new Error("Server port must be between 1 and 65535.");
  }
  return server;
}

function validateOfflineName(value) {
  const name = String(value || "").trim();
  if (!OFFLINE_NAME_PATTERN.test(name)) {
    throw new Error("Offline usernames must be 3–16 characters and contain only letters, numbers, or underscores.");
  }
  return name;
}

function validateInstanceId(value) {
  const id = String(value || "");
  if (!INSTANCE_ID_PATTERN.test(id) || id === "." || id === ".." || pathSegment(id) !== id) {
    throw new Error("Invalid Prism instance ID.");
  }
  return id;
}

function pathSegment(value) {
  return value.replace(/[\\/]/g, "");
}

module.exports = { validateServer, validateOfflineName, validateInstanceId };
