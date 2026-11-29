import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { subscribeOrderSocket } from '../services/orderSocket';

/**
 * React hook subscribing to authenticated real-time order events over WebSocket.
 */
export const useOrderRealtime = ({ enabled = true, onOrderEvent } = {}) => {
  const token = useSelector((state) => state.auth.token);
  const [status, setStatus] = useState('disconnected');
  const callbackRef = useRef(onOrderEvent);

  useEffect(() => {
    callbackRef.current = onOrderEvent;
  }, [onOrderEvent]);

  useEffect(() => {
    if (!enabled || !token) {
      setStatus('disconnected');
      return undefined;
    }

    return subscribeOrderSocket({
      token,
      onStatus: setStatus,
      onEvent: (payload) => {
        if (payload?.type?.startsWith('order:') && payload.order) {
          callbackRef.current?.(payload);
        }
      },
    });
  }, [enabled, token]);

  return { status };
};
