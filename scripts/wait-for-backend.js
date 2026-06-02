const fs = require('fs');
const net = require('net');
const path = require('path');

const configPath = path.join(__dirname, '..', 'server-config.json');
let host = 'localhost';

try {
  const parsed = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
  if (typeof parsed.serverIP === 'string' && parsed.serverIP.trim()) {
    host = parsed.serverIP.trim();
  }
} catch {
  // Keep localhost fallback for single-machine development.
}

const port = 3001;
const timeoutMs = 60000;
const start = Date.now();

function check() {
  const socket = net.createConnection({ host, port });

  socket.once('connect', () => {
    socket.destroy();
    console.log(`Backend reachable at ${host}:${port}`);
    process.exit(0);
  });

  socket.once('error', retry);
  socket.setTimeout(2000, retry);
}

function retry() {
  if (Date.now() - start > timeoutMs) {
    console.error(`Timed out waiting for backend at ${host}:${port}`);
    process.exit(1);
  }

  setTimeout(check, 1000);
}

check();
