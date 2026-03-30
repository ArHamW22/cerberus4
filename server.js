// CERBERUS BACKEND — OPTIMISED + CLEAN

const express   = require('express');
const http      = require('http');
const WebSocket = require('ws');

const app    = express();
const server = http.createServer(app);
const wss    = new WebSocket.Server({ server });

app.use(express.json({ limit: '10kb' }));

// Health check
app.get('/', (_req, res) => {
  res.send('Cerberus backend online');
});

// Broadcast helper
function broadcast(obj) {
  const msg = JSON.stringify(obj);
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  }
}

// WebSocket relay (presence + brainrot)
wss.on('connection', ws => {
  ws.on('message', data => {
    let msg;
    try {
      msg = JSON.parse(data.toString());
    } catch {
      return;
    }
    if (!msg || typeof msg !== 'object') return;

    // Relay everything (presence + brainrot)
    broadcast(msg);
  });
});

// Brainrot scanner endpoint
app.post('/submit', (req, res) => {
  const b = req.body;

  if (!b || !b.name) {
    return res.status(400).json({ error: 'Missing name' });
  }

  const payload = {
    type:     "brainrot",
    name:     b.name,
    gen:      b.gen || "?",
    mutation: b.mutation || "None",
    value:    b.value || 0,
    job_id:   b.job_id || "",
    place_id: b.place_id || ""
  };

  broadcast(payload);
  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log("Cerberus backend running on port", PORT);
});