// Server: menyajikan web app + meneruskan event live TikTok ke HP/browser lewat SSE.
const express = require("express");
const path = require("path");
const { TikTokLiveConnection, WebcastEvent } = require("tiktok-live-connector");

const PORT = process.env.PORT || 3000;
const MAX_ROOMS = 5;                  // batasi jumlah live yang dipantau sekaligus
const rooms = new Map();              // username -> { conn, clients:Set, timer }

function send(res, event, data) {
  res.write((event ? `event: ${event}\n` : "") + `data: ${JSON.stringify(data)}\n\n`);
}
function broadcast(room, event, data) {
  for (const c of room.clients) send(c, event, data);
}

function openRoom(user) {
  const room = { clients: new Set(), conn: null, timer: null, closed: false };
  const connect = () => {
    if (room.closed) return;
    const conn = new TikTokLiveConnection(user);
    room.conn = conn;
    conn.connect()
      .then(() => broadcast(room, "status", { ok: true, msg: "Terhubung ke @" + user }))
      .catch((e) => {
        broadcast(room, "status", { ok: false, msg: "Gagal konek (pastikan @" + user + " sedang LIVE). Coba lagi..." });
        room.timer = setTimeout(connect, 10000);
      });
    conn.on(WebcastEvent.CHAT, (d) =>
      broadcast(room, null, { type: "chat", user: d.user.uniqueId, text: d.comment }));
    conn.on(WebcastEvent.GIFT, (d) =>
      broadcast(room, null, { type: "gift", user: d.user.uniqueId, gift: d.giftName, count: d.repeatCount || 1 }));
    conn.on(WebcastEvent.FOLLOW, (d) =>
      broadcast(room, null, { type: "follow", user: d.user.uniqueId }));
    conn.on(WebcastEvent.DISCONNECTED, () => {
      broadcast(room, "status", { ok: false, msg: "Live terputus. Menyambung ulang..." });
      room.timer = setTimeout(connect, 5000);
    });
  };
  connect();
  return room;
}

function closeRoom(user) {
  const room = rooms.get(user);
  if (!room) return;
  room.closed = true;
  clearTimeout(room.timer);
  try { room.conn && room.conn.disconnect(); } catch (_) {}
  rooms.delete(user);
}

const app = express();
app.use(express.static(path.join(__dirname, "public")));

app.get("/stream", (req, res) => {
  const user = String(req.query.user || "").replace(/^@/, "").toLowerCase().replace(/[^a-z0-9._]/g, "").slice(0, 40);
  if (!user) return res.status(400).send("username kosong");

  let room = rooms.get(user);
  if (!room) {
    if (rooms.size >= MAX_ROOMS) return res.status(503).send("server penuh, coba lagi nanti");
    room = openRoom(user);
    rooms.set(user, room);
  }

  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive", "X-Accel-Buffering": "no" });
  res.flushHeaders();
  send(res, "status", { ok: true, msg: "Menghubungkan ke @" + user + "..." });
  room.clients.add(res);

  const ping = setInterval(() => res.write(": ping\n\n"), 20000);
  req.on("close", () => {
    clearInterval(ping);
    room.clients.delete(res);
    // tutup koneksi TikTok kalau tidak ada yang menonton selama 60 detik
    if (room.clients.size === 0) setTimeout(() => { if (room.clients.size === 0) closeRoom(user); }, 60000);
  });
});

app.listen(PORT, () => console.log("Berjalan di http://localhost:" + PORT));
