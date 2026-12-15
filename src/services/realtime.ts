import Echo from "laravel-echo";
import type Pusher from "pusher-js";
import * as PusherNamespace from "pusher-js";
import client, { API_BASE_URL } from "../api/client";

function resolveConstructor<T>(mod: unknown, namedKey?: string): T | null {
  const queue: unknown[] = [mod];
  const seen = new Set<unknown>();

  while (queue.length > 0) {
    const current = queue.shift();
    if (typeof current === "function") {
      return current as T;
    }
    if (!current || typeof current !== "object" || seen.has(current)) {
      continue;
    }
    seen.add(current);

    const record = current as Record<string, unknown>;
    if ("default" in record) queue.push(record.default);
    if (namedKey && namedKey in record) queue.push(record[namedKey]);
  }

  return null;
}

const PusherCtor =
  resolveConstructor<typeof Pusher>(PusherNamespace, "Pusher") ??
  resolveConstructor<typeof Pusher>(
    (globalThis as Record<string, unknown>).Pusher,
    "Pusher",
  );
const EchoCtor = resolveConstructor<typeof Echo>(Echo, "Echo");

export type RealtimeConnectionState =
  | "disabled"
  | "connecting"
  | "connected"
  | "disconnected";

type StateListener = (state: RealtimeConnectionState) => void;

const WS_DRIVER = (process.env.EXPO_PUBLIC_WS_DRIVER || "pusher").toLowerCase();
const WS_KEY = process.env.EXPO_PUBLIC_WS_KEY?.trim() || "";
const WS_CLUSTER = process.env.EXPO_PUBLIC_WS_CLUSTER?.trim() || "ap1";
const WS_HOST = process.env.EXPO_PUBLIC_WS_HOST?.trim() || "";
const WS_PORT = Number(process.env.EXPO_PUBLIC_WS_PORT || 8080);
const WS_SCHEME = (process.env.EXPO_PUBLIC_WS_SCHEME || "https").toLowerCase();

let echoInstance: Echo<"pusher"> | null = null;
let pusherClient: Pusher | null = null;
let activeToken: string | null = null;
let connectionState: RealtimeConnectionState = "disabled";
const stateListeners = new Set<StateListener>();

function emitState(next: RealtimeConnectionState) {
  connectionState = next;
  stateListeners.forEach((cb) => cb(next));
}

export function isRealtimeConfigured(): boolean {
  return Boolean(WS_KEY && WS_KEY !== "your-pusher-app-key");
}

export function getRealtimeConnectionState(): RealtimeConnectionState {
  return connectionState;
}

export function subscribeRealtimeState(listener: StateListener): () => void {
  stateListeners.add(listener);
  listener(connectionState);
  return () => {
    stateListeners.delete(listener);
  };
}

export function getRealtimeEcho(token: string | null): Echo<"pusher"> | null {
  if (!token || !isRealtimeConfigured()) {
    return null;
  }

  if (echoInstance && activeToken === token) {
    return echoInstance;
  }

  disconnectRealtime();
  activeToken = token;

  if (!PusherCtor || !EchoCtor) {
    console.error("[Realtime] Could not resolve Pusher/Echo constructor", {
      pusherKeys: Object.keys(PusherNamespace ?? {}),
      hasPusher: Boolean(PusherCtor),
      hasEcho: Boolean(EchoCtor),
    });
    emitState("disconnected");
    return null;
  }

  const isReverb = WS_DRIVER === "reverb";
  const forceTLS = isReverb ? WS_SCHEME === "https" : true;

  const authEndpoint = `${API_BASE_URL}/broadcasting/auth`;

  const authorizer = (channel: { name: string }) => ({
    authorize: (
      socketId: string,
      callback: (
        error: Error | null,
        authData: { auth: string } | null,
      ) => void,
    ) => {
      client
        .post(
          authEndpoint,
          {
            socket_id: socketId,
            channel_name: channel.name,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        )
        .then((res) => callback(null, res.data))
        .catch((err) =>
          callback(
            err instanceof Error ? err : new Error("Channel auth failed"),
            null,
          ),
        );
    },
  });

  const pusherOptions = isReverb
    ? {
        cluster: WS_CLUSTER,
        wsHost: WS_HOST,
        wsPort: WS_PORT,
        wssPort: WS_PORT,
        forceTLS,
        enabledTransports: ["ws", "wss"] as ("ws" | "wss")[],
        authorizer,
      }
    : {
        cluster: WS_CLUSTER,
        forceTLS: true,
        authorizer,
      };

  pusherClient = new PusherCtor(WS_KEY, pusherOptions);

  pusherClient.connection.bind(
    "state_change",
    (states: { current: string }) => {
      if (states.current === "connected") {
        emitState("connected");
      } else if (
        states.current === "connecting" ||
        states.current === "initialized"
      ) {
        emitState("connecting");
      } else {
        emitState("disconnected");
      }
    },
  );

  emitState("connecting");

  echoInstance = new EchoCtor({
    broadcaster: "pusher",
    key: WS_KEY,
    cluster: WS_CLUSTER,
    client: pusherClient,
  });

  return echoInstance;
}

export function disconnectRealtime(): void {
  if (echoInstance) {
    try {
      echoInstance.disconnect();
    } catch {
      // Ignore teardown errors
    }
    echoInstance = null;
  }

  if (pusherClient) {
    try {
      pusherClient.disconnect();
    } catch {
      // Ignore teardown errors
    }
    pusherClient = null;
  }

  activeToken = null;
  emitState("disabled");
}
