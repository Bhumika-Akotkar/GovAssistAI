import { createContext, useContext } from 'react';
import { getDeviceId, getDeviceSecret } from '../lib/device';
import { wsUrl } from '../lib/apiConfig';
import { OutboxStatus } from '../offline/Outbox';

/**
 * Resolved from `VITE_SERVER_URL` (or build-time `__SERVER_URL__`) so the client
 * never hardcodes a port that differs between local dev and production hosting.
 */
export const WS_URL = wsUrl('/ws');

/**
 * Chat-specific WebSocket URL for the separate chatbot service
 */
export const CHAT_WS_URL = wsUrl('/chat');

export const SessionContext = createContext(null);

/** Device identity is minted once on first run and reused thereafter. */
export function createDeviceRef() {
  return { id: getDeviceId(), secret: getDeviceSecret() };
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error('useSession must be used inside <SessionProvider>');
  return ctx;
}

export { OutboxStatus };
