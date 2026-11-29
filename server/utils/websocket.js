import jwt from 'jsonwebtoken';
import { WebSocket, WebSocketServer } from 'ws';
import User from '../models/User.js';

let wss = null;
let heartbeatTimer = null;

// Active sockets indexed by authenticated userId and admin role
const userSockets = new Map();
const adminSockets = new Set();

const addUserSocket = (userId, socket) => {
  if (!userSockets.has(userId)) {
    userSockets.set(userId, new Set());
  }
  userSockets.get(userId).add(socket);
};

const removeSocket = (socket) => {
  if (socket.userId && userSockets.has(socket.userId)) {
    const set = userSockets.get(socket.userId);
    set.delete(socket);
    if (set.size === 0) {
      userSockets.delete(socket.userId);
    }
  }
  adminSockets.delete(socket);
};

const extractToken = (req) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    const queryToken = url.searchParams.get('token');
    if (queryToken) return queryToken;
  } catch {
    // Fallback to Authorization header
  }

  const authHeader = req.headers?.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
};

export const initWebSocketServer = (httpServer) => {
  if (wss) return wss;

  wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('error', (err) => {
    console.error('WebSocketServer error:', err.message);
  });

  wss.on('connection', async (socket, req) => {
    let closedEarly = false;
    socket.on('close', () => {
      closedEarly = true;
      removeSocket(socket);
    });
    socket.on('error', () => {
      closedEarly = true;
      removeSocket(socket);
    });

    const token = extractToken(req);
    if (!token) {
      socket.close(4001, 'Authentication required');
      return;
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('_id role name');
      if (closedEarly || socket.readyState !== WebSocket.OPEN) {
        return;
      }
      if (!user) {
        socket.close(4001, 'Session invalid');
        return;
      }

      const userId = String(user._id);
      socket.userId = userId;
      socket.userRole = user.role;
      socket.isAlive = true;

      addUserSocket(userId, socket);
      if (user.role === 'admin') {
        adminSockets.add(socket);
      }

      socket.on('pong', () => {
        socket.isAlive = true;
      });

      socket.send(
        JSON.stringify({
          type: 'ws:connected',
          role: user.role,
          timestamp: new Date().toISOString(),
        })
      );
    } catch {
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close(4001, 'Invalid token');
      }
    }
  });

  heartbeatTimer = setInterval(() => {
    if (!wss) return;
    wss.clients.forEach((socket) => {
      if (socket.isAlive === false) {
        removeSocket(socket);
        socket.terminate();
        return;
      }
      socket.isAlive = false;
      socket.ping();
    });
  }, 30000);

  wss.on('close', () => {
    if (heartbeatTimer) {
      clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
    userSockets.clear();
    adminSockets.clear();
    wss = null;
  });

  return wss;
};

/**
 * Push real-time order updates to the owning customer and connected admins.
 */
export const emitOrderUpdate = (order, eventType = 'order:status_updated') => {
  if (!wss || !order) return;

  const ownerId = String(order.user?._id || order.user || '');
  const targets = new Set();

  if (ownerId && userSockets.has(ownerId)) {
    userSockets.get(ownerId).forEach((s) => targets.add(s));
  }
  adminSockets.forEach((s) => targets.add(s));

  if (targets.size === 0) return;

  const payload = JSON.stringify({
    type: eventType,
    order: typeof order.toObject === 'function' ? order.toObject() : order,
    timestamp: new Date().toISOString(),
  });

  targets.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      try {
        client.send(payload);
      } catch {
        removeSocket(client);
      }
    }
  });
};
