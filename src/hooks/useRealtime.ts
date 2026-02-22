"use client";

/**
 * useRealtime — WebSocket / SSE hook stub.
 *
 * RUNBOOK: To connect to real WebSocket:
 *  1. Set NEXT_PUBLIC_WS_URL in .env.local
 *  2. Replace the mock timeout with ws.onmessage handler
 *  3. The message shape is defined in RealtimeMessage below
 */

import { useEffect, useRef, useState, useCallback } from "react";

export type RealtimeMessageType =
  | "STATUS_UPDATE"
  | "VALIDATION_DONE"
  | "TTL_WARNING"
  | "SESSION_EXPIRED"
  | "ERROR";

export interface RealtimeMessage {
  type: RealtimeMessageType;
  environmentId?: string;
  status?: string;
  stepLabel?: string;
  percentDone?: number;
  consoleUrl?: string;
  stepId?: string;
  passed?: boolean;
  results?: object[];
  minutesRemaining?: number;
  code?: string;
  message?: string;
}

interface UseRealtimeOptions {
  environmentId: string | null;
  token?: string | null;
  onMessage?: (msg: RealtimeMessage) => void;
  enabled?: boolean;
}

interface UseRealtimeReturn {
  isConnected: boolean;
  lastMessage: RealtimeMessage | null;
  reconnect: () => void;
}

export function useRealtime({
  environmentId,
  token,
  onMessage,
  enabled = true,
}: UseRealtimeOptions): UseRealtimeReturn {
  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState<RealtimeMessage | null>(null);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const connect = useCallback(() => {
    if (!environmentId || !enabled) return;

    const wsUrl = process.env.NEXT_PUBLIC_WS_URL;

    if (wsUrl) {
      // ── Real WebSocket connection ──────────────────────────────────
      const url = `${wsUrl}?token=${token ?? ""}&environmentId=${environmentId}`;
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => setIsConnected(true);
      ws.onclose = () => {
        setIsConnected(false);
        reconnectTimerRef.current = setTimeout(connect, 5000);
      };
      ws.onerror = () => {
        ws.close();
      };
      ws.onmessage = (event) => {
        try {
          const msg: RealtimeMessage = JSON.parse(event.data);
          setLastMessage(msg);
          onMessage?.(msg);
        } catch {
          console.warn("[useRealtime] Failed to parse message", event.data);
        }
      };
    } else {
      // ── Mock stub — simulates events for development ───────────────
      setIsConnected(true);
    }
  }, [environmentId, token, enabled, onMessage]);

  const reconnect = useCallback(() => {
    wsRef.current?.close();
    connect();
  }, [connect]);

  useEffect(() => {
    connect();
    return () => {
      wsRef.current?.close();
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
    };
  }, [connect]);

  return { isConnected, lastMessage, reconnect };
}

// ─── Mock provisioning simulation ─────────────────────────────────────────

export function useProvisioningSimulator(
  onEvent: (msg: RealtimeMessage) => void,
  active: boolean
) {
  useEffect(() => {
    if (!active) return;

    const events: [number, RealtimeMessage][] = [
      [500, { type: "STATUS_UPDATE", status: "PROVISIONING", stepLabel: "Initializing Terraform...", percentDone: 10 }],
      [1500, { type: "STATUS_UPDATE", status: "PROVISIONING", stepLabel: "Creating S3 bucket...", percentDone: 35 }],
      [2800, { type: "STATUS_UPDATE", status: "PROVISIONING", stepLabel: "Attaching IAM policies...", percentDone: 60 }],
      [4000, { type: "STATUS_UPDATE", status: "PROVISIONING", stepLabel: "Configuring CloudWatch alarm...", percentDone: 80 }],
      [5200, { type: "STATUS_UPDATE", status: "PROVISIONING", stepLabel: "Finalizing environment...", percentDone: 95 }],
      [6000, { type: "STATUS_UPDATE", status: "READY", stepLabel: "Environment ready!", percentDone: 100 }],
    ];

    const timers = events.map(([delay, msg]) =>
      setTimeout(() => onEvent(msg), delay)
    );

    return () => timers.forEach(clearTimeout);
  }, [active, onEvent]);
}
