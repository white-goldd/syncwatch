const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
  pingTimeout: 60000,
  pingInterval: 25000
});

app.use(express.static(path.join(__dirname, 'public')));

// SPA fallback
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const rooms = {};

function genCode() {
  const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let c = '';
  for (let i = 0; i < 4; i++) c += a[Math.floor(Math.random() * a.length)];
  return c + '-' + Math.floor(1000 + Math.random() * 9000);
}

const COLORS = ['#c084fc','#38bdf8','#34d399','#fb923c','#f472b6','#a78bfa','#60a5fa','#4ade80','#fbbf24','#f87171'];

function roomInfo(rid) {
  const r = rooms[rid];
  if (!r) return null;
  const elapsed = r.isPlaying ? (Date.now() - r.lastUpdated) / 1000 : 0;
  return {
    roomId: rid,
    showTitle: r.showTitle,
    episode: r.episode,
    currentTime: Math.min(r.currentTime + elapsed, r.totalDuration),
    isPlaying: r.isPlaying,
    totalDuration: r.totalDuration,
    members: Object.values(r.members).map(m => ({ id: m.id, name: m.name, color: m.color, initials: m.initials }))
  };
}

io.on('connection', (socket) => {
  socket.on('create_room', ({ name, showTitle, episode, totalDuration }) => {
    const rid = genCode();
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const initials = name.substring(0,2).toUpperCase();
    rooms[rid] = {
      showTitle: showTitle || 'Bilinmeyen',
      episode: episode || '',
      currentTime: 0,
      isPlaying: false,
      totalDuration: totalDuration || 1350,
      lastUpdated: Date.now(),
      members: { [socket.id]: { id: socket.id, name, color, initials } }
    };
    socket.join(rid);
    socket.data = { rid, name, color, initials };
    socket.emit('room_created', roomInfo(rid));
  });

  socket.on('join_room', ({ name, roomId }) => {
    const rid = roomId.trim().toUpperCase();
    if (!rooms[rid]) { socket.emit('room_error', { msg: 'Oda bulunamadı: ' + rid }); return; }
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const initials = name.substring(0,2).toUpperCase();
    rooms[rid].members[socket.id] = { id: socket.id, name, color, initials };
    socket.join(rid);
    socket.data = { rid, name, color, initials };
    socket.emit('room_joined', roomInfo(rid));
    socket.to(rid).emit('member_joined', { member: { id: socket.id, name, color, initials }, members: Object.values(rooms[rid].members) });
  });

  socket.on('video_state', ({ isPlaying, currentTime }) => {
    const rid = socket.data?.rid;
    if (!rooms[rid]) return;
    rooms[rid].isPlaying = isPlaying;
    rooms[rid].currentTime = currentTime;
    rooms[rid].lastUpdated = Date.now();
    socket.to(rid).emit('video_sync', { isPlaying, currentTime, by: socket.data.name });
  });

  socket.on('seek', ({ currentTime }) => {
    const rid = socket.data?.rid;
    if (!rooms[rid]) return;
    rooms[rid].currentTime = currentTime;
    rooms[rid].lastUpdated = Date.now();
    socket.to(rid).emit('seek_sync', { currentTime, by: socket.data.name });
  });

  socket.on('chat', ({ text }) => {
    const rid = socket.data?.rid;
    if (!rooms[rid] || !text?.trim()) return;
    const now = new Date();
    io.to(rid).emit('chat', {
      id: Date.now() + Math.random(),
      name: socket.data.name,
      color: socket.data.color,
      initials: socket.data.initials,
      text: text.trim(),
      time: now.getHours() + ':' + String(now.getMinutes()).padStart(2,'0')
    });
  });

  socket.on('reaction', ({ emoji }) => {
    const rid = socket.data?.rid;
    if (!rooms[rid]) return;
    io.to(rid).emit('reaction', { emoji, name: socket.data.name });
  });

  socket.on('typing', ({ on }) => {
    const rid = socket.data?.rid;
    if (!rooms[rid]) return;
    socket.to(rid).emit('typing', { name: socket.data.name, on });
  });

  socket.on('ping_sw', (cb) => { if (typeof cb === 'function') cb(Date.now()); });

  socket.on('disconnect', () => {
    const rid = socket.data?.rid;
    if (!rid || !rooms[rid]) return;
    delete rooms[rid].members[socket.id];
    if (!Object.keys(rooms[rid].members).length) { delete rooms[rid]; return; }
    io.to(rid).emit('member_left', { name: socket.data.name, members: Object.values(rooms[rid].members) });
  });
});

app.get('/api/rooms', (_, res) => {
  res.json(Object.entries(rooms).map(([id, r]) => ({
    roomId: id, showTitle: r.showTitle, episode: r.episode,
    memberCount: Object.keys(r.members).length, isPlaying: r.isPlaying
  })));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`SyncWatch ▶ http://localhost:${PORT}`));
