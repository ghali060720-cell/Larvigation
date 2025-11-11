const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

let vessels = [
  { id: 1, name: 'LARVIGATION-ALPHA', imo: '1234567', speed: 12, heading: 80, position: { lat: 31.5, lon: -10.0 } },
  { id: 2, name: 'LARVIGATION-BETA', imo: '2345678', speed: 8, heading: 200, position: { lat: 29.0, lon: -18.0 } }
];

app.get('/api/vessels', (req, res) => res.json(vessels));

io.on('connection', (socket) => {
  console.log('Client connected');
});

setInterval(() => {
  vessels = vessels.map(v => {
    const dLat = (Math.random() - 0.5) * 0.02;
    const dLon = (Math.random() - 0.5) * 0.02;
    v.position.lat += dLat;
    v.position.lon += dLon;
    v.speed = Math.max(0, Math.round((v.speed + (Math.random() - 0.5) * 2) * 10) / 10);
    v.heading = (v.heading + Math.round((Math.random() - 0.5) * 20)) % 360;
    io.emit('vessel:update', v);
    return v;
  });
}, 5000);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Larvigation backend running on port ${PORT}`));
