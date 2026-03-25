// socketServer.js (renamed from sockerServer.js)
const path = require('path');
const { logParser } = require('./logParser');
const { matchesFilter } = require('./logFilter');
const follow = require('text-file-follower');
const { Server } = require('socket.io');

// P1 fix: use __dirname so the path is correct regardless of CWD
const LOG_FILE = path.join(__dirname, 'simulated_logs.txt');

function SocketServer({ httpServer }) {
  // P0 fix: CORS restricted to configured origin — was origin: "*"
  const socketServer = new Server(httpServer, {
    cors: {
      origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
  });

  const clientFilters = new Map();
  const clientLogsBuffer = new Map();
  const globalLogBuffer = [];

  // Tail the log file — collect into global buffer
  const follower = follow(LOG_FILE, { catchup: true });
  follower.on('line', (_, line) => {
    const log = logParser(line);
    if (!log) return;

    globalLogBuffer.push(log);
    if (globalLogBuffer.length > 500) globalLogBuffer.shift();

    // Fan out to each connected client's per-filter buffer
    for (const [socketId, filter] of clientFilters.entries()) {
      if (!filter) continue;
      if (matchesFilter(log.timestamp, filter.desiredTime.toLowerCase())) {
        if (!clientLogsBuffer.has(socketId)) clientLogsBuffer.set(socketId, []);
        clientLogsBuffer.get(socketId).push(log);
      }
    }
  });

  // Flush each client's buffer every 5 seconds
  setInterval(() => {
    for (const [socketId, logsForClient] of clientLogsBuffer.entries()) {
      if (!logsForClient.length) continue;
      const socket = socketServer.sockets.sockets.get(socketId);
      if (socket) {
        socket.emit('filteredLogs', logsForClient);
        // P1 fix: clear buffer after sending — was commented out causing unbounded growth
        clientLogsBuffer.set(socketId, []);
      }
    }
  }, 5000);

  socketServer.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.on('setFilter', (filter) => {
      clientFilters.set(socket.id, filter);
      if (!clientLogsBuffer.has(socket.id)) clientLogsBuffer.set(socket.id, []);

      // Replay matching logs from the global buffer immediately on filter set
      const matchingLogs = globalLogBuffer.filter((log) =>
        matchesFilter(log.timestamp, filter.desiredTime.toLowerCase())
      );
      if (matchingLogs.length > 0) {
        clientLogsBuffer.set(socket.id, matchingLogs);
        socket.emit('filteredLogs', matchingLogs);
        clientLogsBuffer.set(socket.id, []);
      }
    });

    socket.on('disconnect', () => {
      console.log('Client disconnected:', socket.id);
      clientFilters.delete(socket.id);
      clientLogsBuffer.delete(socket.id);
    });
  });
}

module.exports = { SocketServer };
