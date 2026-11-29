import { resolveWebSocketUrl } from './api';

let socket = null;
let activeToken = null;
let status = 'disconnected';
let reconnectAttempts = 0;
let reconnectTimer = null;
let closeGraceTimer = null;

const messageListeners = new Set();
const statusListeners = new Set();

const notifyStatus = (nextStatus) => {
  status = nextStatus;
  statusListeners.forEach((cb) => cb(nextStatus));
};

const clearTimers = () => {
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (closeGraceTimer) {
    clearTimeout(closeGraceTimer);
    closeGraceTimer = null;
  }
};

const connect = (token) => {
  if (!token || typeof window === 'undefined') return;
  clearTimers();

  if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
    if (activeToken === token) return;
    socket.close(1000, 'Token updated');
  }

  const wsUrl = resolveWebSocketUrl(token);
  if (!wsUrl) return;

  activeToken = token;
  notifyStatus(reconnectAttempts > 0 ? 'reconnecting' : 'connecting');

  const ws = new WebSocket(wsUrl);
  socket = ws;

  ws.onopen = () => {
    if (socket !== ws) return;
    reconnectAttempts = 0;
    notifyStatus('connected');
  };

  ws.onmessage = (event) => {
    try {
      const payload = JSON.parse(event.data);
      messageListeners.forEach((cb) => cb(payload));
    } catch {
      // Ignore malformed frames
    }
  };

  ws.onclose = (event) => {
    if (socket !== ws) return;
    socket = null;

    if (event.code === 4001 || messageListeners.size === 0 || !activeToken) {
      notifyStatus('disconnected');
      return;
    }

    const delay = Math.min(10000, 1000 * 2 ** reconnectAttempts);
    reconnectAttempts += 1;
    notifyStatus('reconnecting');

    reconnectTimer = setTimeout(() => {
      if (messageListeners.size > 0 && activeToken) {
        connect(activeToken);
      }
    }, delay);
  };

  ws.onerror = () => {
    // onclose will trigger reconnection when appropriate
  };
};

export const disconnectOrderSocket = () => {
  clearTimers();
  activeToken = null;
  reconnectAttempts = 0;
  if (socket) {
    socket.close(1000, 'Session ended');
    socket = null;
  }
  notifyStatus('disconnected');
};

/**
 * Subscribe to real-time order updates using a shared singleton WebSocket.
 * Uses a brief teardown grace delay so React StrictMode double-mounts reuse
 * the handshake without prematurely closing sockets mid-connect.
 */
export const subscribeOrderSocket = ({ token, onEvent, onStatus }) => {
  if (onEvent) messageListeners.add(onEvent);
  if (onStatus) {
    statusListeners.add(onStatus);
    onStatus(status);
  }

  if (closeGraceTimer) {
    clearTimeout(closeGraceTimer);
    closeGraceTimer = null;
  }

  if (token) {
    connect(token);
  }

  return () => {
    if (onEvent) messageListeners.delete(onEvent);
    if (onStatus) statusListeners.delete(onStatus);

    if (messageListeners.size === 0) {
      closeGraceTimer = setTimeout(() => {
        if (messageListeners.size === 0) {
          disconnectOrderSocket();
        }
      }, 250);
    }
  };
};
