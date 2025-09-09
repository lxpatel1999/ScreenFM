// Minimal Node.js WebSocket server and static file server for ScreenFM frontend
const http = require('http');
const WebSocket = require('ws');
const fs = require('fs');
const path = require('path');

const PORT = 3000;
const WS_BACKEND = 'ws://localhost:8765';

// Serve static index.html
const server = http.createServer((req, res) => {
  if (req.url === '/' || req.url === '/index.html') {
    fs.readFile(path.join(__dirname, 'index.html'), (err, data) => {
      if (err) {
        res.writeHead(500);
        res.end('Error loading index.html');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      }
    });
  } else {
    res.writeHead(404);
    res.end('Not found');
  }
});

// Proxy WebSocket messages from backend to browser
const wss = new WebSocket.Server({ server });
wss.on('connection', (ws) => {
  const backend = new WebSocket(WS_BACKEND);
  backend.on('message', (msg) => ws.send(msg));
  backend.on('close', () => ws.close());
  ws.on('close', () => backend.close());
});

server.listen(PORT, () => {
  console.log(`Frontend server running at http://localhost:${PORT}`);
});
